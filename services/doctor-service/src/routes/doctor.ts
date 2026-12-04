import { initServer } from "@ts-rest/express";
import { doctorContract } from "../contracts/doctor.js";
import * as doctorController from "../controllers/doctor.controller.js";
import {
    callController,
} from "../utils/ts-rest-adapter.js";
import {
    rateLimiter,
    authenticate,
    rateLimitConfig,
    authorize,
} from "../middlewares/index.js";

const s = initServer();

export const doctorRoutes = s.router(doctorContract, {
    createDoctorProfile: {
        middleware: [
            authenticate,
            authorize("DOCTOR"),
            // rateLimiter(rateLimitConfig.createDoctorProfile)
        ],
        handler: async (r) => callController(doctorController.createDoctorProfile)(r),
    },
    getDoctorProfile: {
        middleware: [
            authenticate,
            authorize("DOCTOR"),
            // rateLimiter(rateLimitConfig.getDoctorProfile)
        ],
        handler: async (r) => callController(doctorController.getDoctorProfile)(r),
    },
    updateDoctorProfile: {
        middleware: [
            authenticate,
            authorize("DOCTOR"),
            // rateLimiter(rateLimitConfig.updateDoctorProfile)
        ],
        handler: async (r) => callController(doctorController.udpateDoctorProfile)(r),
    }
});