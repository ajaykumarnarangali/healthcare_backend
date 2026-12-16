import { initServer } from "@ts-rest/express";
import { userContract } from "../contracts/user/user.js";
import * as userController from "../controllers/user.controller.js";
import type { Response } from "express";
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

export const userRoutes = s.router(userContract, {
    createUserProfile: {
        middleware: [
            authenticate,
            // rateLimiter(rateLimitConfig.createProfile),
            uploadSingleFile("profilePhoto")
        ],
        handler: async (r) => callController(userController.createProfile)(r),
    },
    updateUserProfile: {
        middleware: [
            authenticate,
            // rateLimiter(rateLimitConfig.updateProfile),
            uploadSingleFile("profilePhoto")
        ],
        handler: async (r) => callController(userController.updateProfile)(r),
    },
    getUserProfile: {
        middleware: [
            authenticate,
            // rateLimiter(rateLimitConfig.getProfile)
        ],
        handler: async (r) => callController(userController.getProfile)(r),
    },
    getUsersByQuery: {
        middleware: [
            authenticate,
            authorize("GLOBAL_ADMIN"),
            // rateLimiter(rateLimitConfig.getUsersByQuery)
        ],
        handler: async (r) => callController(userController.getUsersByQuery)(r),
    },
    inviteHospitalAdmin: {
        middleware: [
            authenticate,
            authorize("GLOBAL_ADMIN"),
            // rateLimiter(rateLimitConfig.inviteHospitalAdmin)
        ],
        handler: async (r) => callController(userController.inviteHospitalAdmin)(r),
    },
    acceptInvitation: {
        middleware: [
            // rateLimiter(rateLimitConfig.acceptInvitation)
        ],
        handler: async (r) => callController(userController.acceptInvitation)(r),
    },
    getDoctorDirectory: {
        middleware: [
            authenticate,
            authorize("HOSPITAL_ADMIN"),
            // rateLimiter(rateLimitConfig.getDoctorDirectory)
        ],
        handler: async (r) => callController(userController.getDoctorDirectory)(r),
    }
});