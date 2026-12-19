import { SOCKET_ROOM_KEYS } from "../constants/web-socket.constant.js";
import { notificationEventSchema } from "../contracts/notification/schema.js";
import { getIO } from "../loaders/socketLoader.js";
import { logger } from "../utils/logger.js";

export interface NotificationData {
    eventId: string;
    recipientId: string;
    actorId: string;
    title: string;
    content: string;
    notification_type: string;
}

export async function createAndEmitNotification(
    notificationData: NotificationData
) {

    const validation = notificationEventSchema.safeParse(notificationData);

    if (!validation.success) {
        logger.error(
            { errors: validation.error.flatten() },
            "Invalid notification data. Skipping notification emission."
        );
        return;
    }

    const io = getIO();
    const roomKey = SOCKET_ROOM_KEYS.USER_NOTIFICATION(notificationData.recipientId)


    io.to(roomKey).emit("notification", notificationData);
}