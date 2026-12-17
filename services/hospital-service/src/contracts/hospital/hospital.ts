import { initContract } from "@ts-rest/core";
import * as hospitalSchema from "./schema.js";

const c = initContract();
const BASIC_ENDPOINT = "/api/hospitals" as const;

export const hospitalContract = c.router({
    createHospital: {
        method: 'POST',
        path: BASIC_ENDPOINT,
        body: hospitalSchema.createHospitalSchema,
        responses: {
            201: hospitalSchema.createHospitalResponse
        }
    },
    updateHospital: {
        method: 'PATCH',
        path: `${BASIC_ENDPOINT}/:hospitalId`,
        pathParams: hospitalSchema.updateHospitalPathParam,
        body: hospitalSchema.updateHospitalSchema,
        responses: {
            200: hospitalSchema.updateHospitalResponse
        }
    },
    getAllHospitals: {
        method: 'GET',
        path: `${BASIC_ENDPOINT}/admin/list`,
        query: hospitalSchema.getHospitalsQuerySchema,
        responses: {
            200: hospitalSchema.getHospitalsResponse
        }
    },
    getHospitalsSummary: {
        method: 'GET',
        path: `${BASIC_ENDPOINT}/admin/summary`,
        query: hospitalSchema.getHospitalsSummaryQuerySchema,
        responses: {
            200: hospitalSchema.getHospitalsSummaryResponse
        }
    },
    getHospital: {
        method: 'GET',
        path: `${BASIC_ENDPOINT}/details/:hospitalId`,
        pathParams: hospitalSchema.getHospitalPathParam,
        responses: {
            200: hospitalSchema.getHospitalResponse
        }
    },
    assignDoctor: {
        method: 'POST',
        path: `${BASIC_ENDPOINT}/doctor/assign`,
        body: hospitalSchema.assignDoctorSchema,
        responses: {
            201: hospitalSchema.assignDoctorResponse
        }
    },
    removeDoctorAssignment: {
        method: 'DELETE',
        path: `${BASIC_ENDPOINT}/doctor/assign/:assignmentId`,
        pathParams: hospitalSchema.removeDoctorAssignmentSchema,
        responses: {
            200: hospitalSchema.removeDoctorAssignmentResponse
        }
    },
});