export const SOCKET_ROOM_KEYS = {
    USER_NOTIFICATION: (userId: string) => `user:${userId}`,
} as const;