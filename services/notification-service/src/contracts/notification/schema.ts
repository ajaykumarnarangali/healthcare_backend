import { z } from "zod";

export const notificationEventSchema = z.object({
    eventId: z.string({
        required_error: "Event ID is required",
        invalid_type_error: "Event ID must be a string"
    }).uuid("Event ID must be a valid UUID"),

    recipientId: z.string({
        required_error: "Recipient ID is required",
        invalid_type_error: "Recipient ID must be a string"
    }).uuid("Recipient ID must be a valid UUID"),

    actorId: z.string({
        required_error: "Actor ID is required",
        invalid_type_error: "Actor ID must be a string"
    }).uuid("Actor ID must be a valid UUID"),

    title: z.string({
        required_error: "Notification title is required",
        invalid_type_error: "Notification title must be a string"
    })
        .trim()
        .min(1, "Notification title cannot be empty")
        .max(255, "Notification title cannot exceed 255 characters"),

    content: z.string({
        required_error: "Notification content is required",
        invalid_type_error: "Notification content must be a string"
    })
        .trim()
        .min(1, "Notification content cannot be empty"),

    notification_type: z.string({
        required_error: "Notification type is required",
        invalid_type_error: "Notification type must be a string"
    })
        .trim()
        .min(1, "Notification type cannot be empty")
});