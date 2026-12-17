import { APIError } from "../error/APIError.js";
import { STATUS_CODES, type UserRole } from "../constants/index.js";
import * as hospitalService from "../services/hospital.service.js";
import type {
    DoctorAssignMentReq,
    HospitalCreationReq,
    HospitalGetReq,
    HospitalsGetReq,
    HospitalsSummaryGetReq,
    HospitalUpdationReq,
    RemoveDoctorAssignmentReq
} from "../contracts/hospital/types.js";
import { assignDoctorSchema, getHospitalsQuerySchema, getHospitalsSummaryQuerySchema } from "../contracts/hospital/schema.js";

export async function createHospital(req: HospitalCreationReq) {

    const hospitalData = req.body;
    const hospitalImage = req.file;
    await hospitalService.createHospital(hospitalData, hospitalImage);

    return {
        status: STATUS_CODES.CREATED,
        body: {
            success: true,
            message: "Hospital created successfully"
        }
    };
}

export async function updateHospital(req: HospitalUpdationReq) {
    const hospitalData = req.body;
    const hospitalImage = req.file;
    const { hospitalId } = req.params;

    if (!hospitalImage && Object.keys(hospitalData).length === 0) {
        throw new APIError(
            STATUS_CODES.BAD_REQUEST,
            'At least one detail or a new image is required'
        );
    }

    await hospitalService.updateHospital(hospitalId, hospitalData, hospitalImage);

    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "Hospital updated successfully"
        }
    };
}

export async function getHospital(req: HospitalGetReq) {
    const role = req.user!.role;
    const { hospitalId } = req.params;

    const hospitalDetails = await hospitalService.getHospital(hospitalId, role as UserRole);

    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "Hospital fetched successfully",
            data: {
                hospitalDetails
            }
        }
    };
}

export async function getHospitals(req: HospitalsGetReq) {
    const query = req.query;
    const result = getHospitalsQuerySchema.parse(query)

    const { hospitals, pagination } = await hospitalService.getHospitals(result);

    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "Hospital fetched successfully",
            data: {
                hospitals,
                pagination
            }
        }
    };
}

export async function getHospitalsSummary(req: HospitalsSummaryGetReq) {
    const query = req.query;
    const result = getHospitalsSummaryQuerySchema.parse(query)

    const { hospitals, pagination } = await hospitalService.getHospitalsSummary(result);
    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "Hospital fetched successfully",
            data: {
                hospitals,
                pagination
            }
        }
    };
}

export async function assignDoctor(req: DoctorAssignMentReq) {
    const { userId } = req.user!;
    const payLoad = assignDoctorSchema.parse(req.body);

    const assignedData = await hospitalService.assignDoctor(userId, payLoad);
    return {
        status: 201,
        body: {
            message: "Doctor assigned successfully",
            data: assignedData
        }
    };
}

export async function removeDoctorAssignment(req: RemoveDoctorAssignmentReq) {
    const { userId } = req.user!;
    const { assignmentId } = req.params;

    await hospitalService.removeDoctorAssignment(userId, assignmentId);

    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "Doctor assignment removed successfully"
        }
    };
}