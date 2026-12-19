import { getRabbitMQChannel } from "../loaders/init.js";
import {
    RABBITMQ_EXCHANGE,
    IN_APP_NOTIFICATION_QUEUE,
    NOTIFICATION_DLQ,
    RABBITMQ_ROUTING_KEYS
} from "../constants/rabbitmq.constants.js";
import * as processedEventRepository from "../repositories/processed-event.repository.js";
import * as InappNotificationService from "../services/in-app-notification.service.js";
import { logger } from "../utils/logger.js";

export function startInAppNotificationConsumer() {
    const channel = getRabbitMQChannel();

    channel.consume(IN_APP_NOTIFICATION_QUEUE, async (message) => {
        if (!message) return;

        try {
            const event = JSON.parse(
                message.content.toString()
            );

            logger.info(
                {
                    eventId: event.eventId,
                    routingKey: message.fields.routingKey,
                },
                "In-app notification event received"
            );

            const alreadyProcessed =
                await processedEventRepository.exists(event.eventId);

            if (alreadyProcessed) {
                logger.info(
                    { eventId: event.eventId },
                    "Event already processed, skipping"
                );

                channel.ack(message);
                return;
            }

            switch (message.fields.routingKey) {
                case RABBITMQ_ROUTING_KEYS.IN_APP_NOTIFICATION:
                    await InappNotificationService.createAndEmitNotification(event);
                    await processedEventRepository.markAsProcessed(event.eventId);
                    logger.info(
                        {
                            email: event.email,
                            eventId: event.eventId,
                            routingKey: message.fields.routingKey,
                        },
                        "Email verification notification processed successfully"
                    );
                    break;

                default:
                    throw new Error(
                        `Unsupported in-app event: ${message.fields.routingKey}`
                    );
            }

            await processedEventRepository.markAsProcessed(
                event.eventId,
            );

            logger.info(
                {
                    eventId: event.eventId,
                    routingKey: message.fields.routingKey
                },
                "In-app notification processed successfully"
            );

            channel.ack(message);

        } catch (error) {
            logger.error(
                { err: error },
                "Failed to process in-app notification event"
            );

            const headers = message.properties.headers ?? {};
            const retryCount = Number(headers["x-retry-count"] ?? 0);

            if (retryCount < 3) {
                channel.publish(
                    RABBITMQ_EXCHANGE,
                    message.fields.routingKey,
                    message.content,
                    {
                        persistent: true,
                        headers: {
                            ...headers,
                            "x-retry-count": retryCount + 1
                        }
                    }
                );
            } else {
                channel.sendToQueue(
                    NOTIFICATION_DLQ,
                    message.content,
                    {
                        persistent: true,
                        headers: {
                            ...headers,
                            "x-retry-count": retryCount,
                            "x-original-queue": IN_APP_NOTIFICATION_QUEUE,
                            "x-original-routing-key": message.fields.routingKey
                        }
                    }
                );
            }

            channel.ack(message);
        }
    });
}
