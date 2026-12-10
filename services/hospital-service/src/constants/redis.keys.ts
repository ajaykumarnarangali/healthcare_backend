export const REDIS_KEYS = {
    HOSPITAL_COUNT: "hospitals:count:all",
    HOSPITAL_DEPARTMENTS: (hospitalId: string) =>
        `hospitals:${hospitalId}:departments`,
};