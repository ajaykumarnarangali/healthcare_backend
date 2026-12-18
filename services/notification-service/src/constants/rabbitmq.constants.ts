export const RABBITMQ_EXCHANGE = "healthcare.events";

export const EMAIL_NOTIFICATION_QUEUE = "email.notification.queue";
export const IN_APP_NOTIFICATION_QUEUE = "in_app.notification.queue";

export const NOTIFICATION_DLQ = "notification.dlq";

export const RABBITMQ_ROUTING_KEYS = {
    // Email events
    USER_EMAIL_VERIFICATION_REQUESTED:
        "user.email_verification.requested",

    USER_HOSPITAL_ADMIN_INVITATION_REQUESTED:
        "user.hospital_admin_invitation.requested",
        
    // In-app notification events
    DOCTOR_ASSIGNED:
        "doctor.assigned",

    DOCTOR_REMOVED:
        "doctor.removed",

} as const;