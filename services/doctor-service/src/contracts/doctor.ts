import { initContract } from "@ts-rest/core";
import * as DoctorSchema from "./schema.js";

const c = initContract();
const BASIC_ENDPOINT = "/api/doctor" as const;

export const doctorContract = c.router({
    createDoctorProfile: {
        method: "POST",
        path: `${BASIC_ENDPOINT}/professional-info`,
        body: DoctorSchema.createDoctorProfile,
        responses: {
            201: DoctorSchema.createDoctorProfileResponse,
        }
    },
    getDoctorProfile: {
        method: "GET",
        path: `${BASIC_ENDPOINT}/professional-info`,
        responses: {
            200: DoctorSchema.getDoctorProfileResponse,
        }
    },
    updateDoctorProfile: {
        method: "PATCH",
        path: `${BASIC_ENDPOINT}/professional-info`,
        body: DoctorSchema.updateDoctorProfile,
        responses: {
            200: DoctorSchema.updateDoctorProfileResponse,
        }
    }
});