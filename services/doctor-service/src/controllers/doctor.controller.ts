import { STATUS_CODES } from "../constants/statusCodes.js";
import * as doctorService from "../services/doctor.service.js";
import type {
    createDoctorProfileRequest,
    emptyRequest
    , updateDoctorProfileRequest
} from "../contracts/types.js";

export async function createDoctorProfile(req: createDoctorProfileRequest) {
    const { userId } = req.user!;
    const payload = req.body;

    const {
        professionalInfo,
        clinicInfo
    } = await doctorService.createDoctorProfile(payload, userId);

    return {
        status: STATUS_CODES.CREATED,
        body: {
            success: true,
            message: "Doctor professional profile created successfully.",
            data: {
                professionalInfo,
                clinicInfo
            }
        }
    };
}

export async function getDoctorProfile(req: emptyRequest) {
    const { userId } = req.user!;

    const {
        professionalInfo,
        clinicInfo
    } = await doctorService.getDoctorProfile(userId);

    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "Doctor professional profile fetched successfully.",
            data: {
                professionalInfo,
                clinicInfo
            }
        }
    };
}

export async function udpateDoctorProfile(req: updateDoctorProfileRequest) {
    const { userId } = req.user!;
    const payload = req.body;

    const {
        professionalInfo,
        clinicInfo
    } = await doctorService.updateDoctorProfile(payload, userId);

    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "Doctor professional profile udpated successfully.",
            data: {
                professionalInfo,
                clinicInfo
            }
        }
    };
}