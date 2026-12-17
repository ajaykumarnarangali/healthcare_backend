import { initServer } from "@ts-rest/express";
import { hospitalContract } from "../contracts/hospital/hospital.js";
import * as hospitalController from "../controllers/hosptial.controller.js";
import {
    callController
} from "../utils/ts-rest-adapter.js";
import {
    authorize,
    rateLimiter,
    authenticate,
    rateLimitConfig,
    uploadSingleFile
} from "../middlewares/index.js";

const s = initServer();

export const hospitalRoutes = s.router(hospitalContract, {
    createHospital: {
        middleware: [
            authenticate,
            authorize("GLOBAL_ADMIN"),
            rateLimiter(rateLimitConfig.createHospital),
            uploadSingleFile("hospitalImage")
        ],
        handler: async (r) => callController(hospitalController.createHospital)(r),
    },
    updateHospital: {
        middleware: [
            authenticate,
            authorize("GLOBAL_ADMIN"),
            // rateLimiter(rateLimitConfig.updateHospital),
            uploadSingleFile("hospitalImage")
        ],
        handler: async (r) => callController(hospitalController.updateHospital)(r)
    },
    getAllHospitals: {
        middleware: [
            authenticate,
            authorize("GLOBAL_ADMIN"),
            // rateLimiter(rateLimitConfig.getHospitals_admin),
        ],
        handler: async (r) => callController(hospitalController.getHospitals)(r)
    },
    getHospitalsSummary: {
        middleware: [
            authenticate,
            authorize("GLOBAL_ADMIN"),
            // rateLimiter(rateLimitConfig.getHospitals_summary_admin),
        ],
        handler: async (r) => callController(hospitalController.getHospitalsSummary)(r)
    },
    getHospital: {
        middleware: [
            authenticate,
            // rateLimiter(rateLimitConfig.getHospital),
            uploadSingleFile("hospitalImage")
        ],
        handler: async (r) => callController(hospitalController.getHospital)(r)
    },
    assignDoctor: {
        middleware: [
            authenticate,
            authorize("HOSPITAL_ADMIN"),
            // rateLimiter(rateLimitConfig.assignDoctor),
        ],
        handler: async (r) => callController(hospitalController.assignDoctor)(r)
    },
    removeDoctorAssignment: {
        middleware: [
            authenticate,
            authorize("HOSPITAL_ADMIN"),
            rateLimiter(rateLimitConfig.removeDoctorAssignment),
        ],
        handler: async (r) => callController(hospitalController.removeDoctorAssignment)(r)
    }
}); 