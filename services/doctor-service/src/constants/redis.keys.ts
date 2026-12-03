export const REDIS_KEYS = {
    doctorProfile: (userId: string) =>
        `doctor:profile:${userId}`
};