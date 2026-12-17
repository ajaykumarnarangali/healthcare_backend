const FIFTEEN_MINUTES = 15 * 60 * 1000;

export type RateLimitEndpoint =
    | "createHospital"
    | "updateHospital"
    | "getHospital"
    | "getHospitals_admin"
    | "getHospitals_summary_admin"
    | "createDepartment"
    | "updateDepartment"
    | "getDepartments"
    | "getDeptDirectory"
    | "assignDoctor"
    | "removeDoctorAssignment";

export type RateLimitConfig = {
    name: string,
    windowMs: number;
    limit: number;
    keyTypes: Array<"ip" | "email" | "userId">;
};

export const rateLimitConfig: Record<RateLimitEndpoint, RateLimitConfig> = {
    //hospital routes
    createHospital: {
        name: "hospital:create",
        windowMs: FIFTEEN_MINUTES,
        limit: 5,
        keyTypes: ["ip", "userId"]
    },
    updateHospital: {
        name: "hospital:create",
        windowMs: FIFTEEN_MINUTES,
        limit: 5,
        keyTypes: ["ip", "userId"]
    },
    getHospital: {
        name: "hospital:get-single",
        windowMs: FIFTEEN_MINUTES,
        limit: 5,
        keyTypes: ["ip", "userId"]
    },
    getHospitals_admin: {
        name: "hospitals:admin",
        windowMs: FIFTEEN_MINUTES,
        limit: 25,
        keyTypes: ["ip", "userId"]
    },
    getHospitals_summary_admin: {
        name: "hospitals_summary:admin",
        windowMs: FIFTEEN_MINUTES,
        limit: 25,
        keyTypes: ["ip", "userId"]
    },
    assignDoctor: {
        name: "hospitals:assign-doctor",
        windowMs: FIFTEEN_MINUTES,
        limit: 25,
        keyTypes: ["ip", "userId"]
    },
    removeDoctorAssignment: {
        name: "hospitals:remove-assigned-doctor",
        windowMs: FIFTEEN_MINUTES,
        limit: 25,
        keyTypes: ["ip", "userId"]
    },
    // department routes

    createDepartment: {
        name: "dept:create",
        windowMs: FIFTEEN_MINUTES,
        limit: 15,
        keyTypes: ["ip", "userId"]
    },
    updateDepartment: {
        name: "dept:update",
        windowMs: FIFTEEN_MINUTES,
        limit: 15,
        keyTypes: ["ip", "userId"]
    },

    getDepartments: {
        name: "dept:get-all",
        windowMs: FIFTEEN_MINUTES,
        limit: 15,
        keyTypes: ["ip", "userId"]
    },

    getDeptDirectory: {
        name: "dept:get-directory",
        windowMs: FIFTEEN_MINUTES,
        limit: 15,
        keyTypes: ["ip", "userId"]
    }
} as const;