import { STATUS_CODES } from "../constants/statusCodes.js";
import * as doctorRepository from "../repositories/doctor.repository.js";
import * as userService from "../services/user.grpc.service.js";
import type { createDoctorProfileBody } from "../contracts/schema.js";
import { APIError } from "../error/APIError.js";


export async function createDoctorProfile(data: createDoctorProfileBody, userId: string) {

    const doctorProfile = await doctorRepository.getDoctorProfile(userId);
    if (doctorProfile) {
        throw new APIError(
            STATUS_CODES.CONFLICT,
            "Doctor profile already exists"
        );
    }

    let isLicenseVerified;

    try {
        isLicenseVerified = await userService.VerifyDoctorLicense(
            userId,
            data.licenseNumber
        );
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Doctor license verification failed";

        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            message
        );
    }

    if (!isLicenseVerified.is_verified) {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "Doctor license verification failed"
        );
    }

    const isIndependentPracticeEnabled = data.independentPracticeEnabled;
    let professionalData;
    let clinicData;

    if (isIndependentPracticeEnabled) {
        const {
            clinicAddress,
            latitude,
            longitude,
            onlineConsultationEnabled,
            offlineConsultationEnabled,
            ...professionalInfo
        } = data;

        professionalData = professionalInfo;

        clinicData = {
            clinicAddress,
            latitude,
            longitude,
            onlineConsultationEnabled,
            offlineConsultationEnabled
        };
    } else {
        professionalData = data;
        clinicData = null;
    }

    const {
        professionalInfo,
        clinicInfo
    } = await doctorRepository.createProfile(userId, professionalData, clinicData);

    return {
        professionalInfo,
        clinicInfo
    }
}