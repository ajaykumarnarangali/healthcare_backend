const FIFTEEN_MINUTES = 15 * 60 * 1000;

export type RateLimitEndpoint =
    | "createDoctorProfile"
    | "getDoctorProfile"
    | "updateDoctorProfile";

export type RateLimitConfig = {
    name: string,
    windowMs: number;
    limit: number;
    keyTypes: Array<"ip" | "email" | "userId">;
};
export const rateLimitConfig: Record<RateLimitEndpoint, RateLimitConfig> = {
    createDoctorProfile: {
        name: "doctor:create-professionalInfo",
        windowMs: FIFTEEN_MINUTES,
        limit: 5,
        keyTypes: ["ip"]
    },
    getDoctorProfile: {
        name: "doctor:get-professionalInfo",
        windowMs: FIFTEEN_MINUTES,
        limit: 5,
        keyTypes: ["ip"]
    },
    updateDoctorProfile: {
        name: "doctor:update-professionalInfo",
        windowMs: FIFTEEN_MINUTES,
        limit: 5,
        keyTypes: ["ip"]
    }
} as const;