import { startEmailNotificationConsumer } from "./email-notification.consumer.js";
import { startInAppNotificationConsumer } from "./in-app-notification.consumer.js";

export function startNotificationConsumers() {
    startEmailNotificationConsumer();
    startInAppNotificationConsumer();
}