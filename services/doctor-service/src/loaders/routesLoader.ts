import type { Express } from "express";
import { createExpressEndpoints } from "@ts-rest/express";
import { doctorContract } from "../contracts/doctor.js";
import { doctorRoutes } from "../routes/doctor.js";
import { requestValidationErrorHandler } from "../error/errorHandler.js";

export function routerLoader(app: Express) {
    createExpressEndpoints(
        doctorContract,
        doctorRoutes,
        app,
        {
            requestValidationErrorHandler
        }
    );
}