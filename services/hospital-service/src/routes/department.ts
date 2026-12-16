import { initServer } from "@ts-rest/express";
import { deptContract } from "../contracts/department/department.js";
import * as deptController from "../controllers/department.controller.js";
import {
    callController
} from "../utils/ts-rest-adapter.js";
import {
    authorize,
    rateLimiter,
    authenticate,
    rateLimitConfig
} from "../middlewares/index.js";

const s = initServer();

export const deptRoutes = s.router(deptContract, {
    getDepartments: {
        middleware: [
            authenticate,
            authorize("HOSPITAL_ADMIN"),
            // rateLimiter(rateLimitConfig.getDepartments)
        ],
        handler: async (r) => callController(deptController.getDepartments)(r),
    },
    createDepartment: {
        middleware: [
            authenticate,
            authorize("HOSPITAL_ADMIN"),
            // rateLimiter(rateLimitConfig.createDepartment)
        ],
        handler: async (r) => callController(deptController.createDepartment)(r),
    },
    updateDepartment: {
        middleware: [
            authenticate,
            authorize("HOSPITAL_ADMIN"),
            // rateLimiter(rateLimitConfig.updateDepartment)
        ],
        handler: async (r) => callController(deptController.updateDepartment)(r),
    },
    getDepartmentDirectory: {
        middleware: [
            authenticate,
            authorize("HOSPITAL_ADMIN"),
            // rateLimiter(rateLimitConfig.getDeptDirectory)
        ],
        handler: async (r) => callController(deptController.getDepartmentDirectory)(r),
    }
});