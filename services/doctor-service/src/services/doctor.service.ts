import * as doctorRepository from "../repositories/doctor.repository.js";
import * as userService from "../services/user.grpc.service.js";
import type { createDoctorProfileBody, udpateDoctorProfileBody } from "../contracts/schema.js";
import { APIError } from "../error/APIError.js";
import { retry } from "../utils/retry.js";
import { getRedisClient } from "../loaders/redisLoader.js";
import {
    REDIS_KEYS,
    STATUS_CODES
} from "../constants/index.js";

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
            onlineConsultationFee,
            offlineConsultationFee,
            ...professionalInfo
        } = data;

        professionalData = professionalInfo;

        clinicData = {
            clinicAddress,
            latitude,
            longitude,
            onlineConsultationEnabled,
            offlineConsultationEnabled,
            onlineConsultationFee,
            offlineConsultationFee,
        };

    } else {
        professionalData = data;
        clinicData = null;
    }

    const {
        professionalInfo,
        clinicInfo
    } = await doctorRepository.createProfile(userId, professionalData, clinicData);

    const redisClient = getRedisClient();
    const redisKey = REDIS_KEYS.doctorProfile(userId);
    try {
        await retry(
            () => redisClient.set(
                redisKey,
                JSON.stringify({
                    professionalInfo,
                    clinicInfo
                }),
                { EX: 1800 }
            ),
            3,
            2000,
            "Cache doctor profile in Redis"
        );
    } catch (error) {
        console.error("Failed to cache doctor profile", error);
    }

    return {
        professionalInfo,
        clinicInfo
    }
}

export async function getDoctorProfile(userId: string) {

    const redisClient = getRedisClient();
    const redisKey = REDIS_KEYS.doctorProfile(userId);
    let cachedProfile: string | null = null;

    try {
        cachedProfile = await retry(
            () => redisClient.get(redisKey),
            3,
            2000,
            "Get doctor profile from Redis"
        );
    } catch (error) {
        console.error("Failed to retrieve doctor profile from Redis", error);
    }

    if (cachedProfile) {
        const { professionalInfo, clinicInfo } = JSON.parse(cachedProfile);
        return {
            professionalInfo,
            clinicInfo,
        };
    }

    const { professionalInfo, clinicInfo } = await doctorRepository.getFullDoctorProfile(userId);

    try {
        await retry(
            () => redisClient.set(
                redisKey,
                JSON.stringify({
                    professionalInfo,
                    clinicInfo
                }),
                { EX: 1800 }
            ),
            3,
            2000,
            "Cache doctor profile in Redis"
        );
    } catch (error) {
        console.error("Failed to cache doctor profile", error);
    }

    return {
        professionalInfo,
        clinicInfo
    }
}

export async function updateDoctorProfile(data: udpateDoctorProfileBody, userId: string) {

    const existingProfile =
        await doctorRepository.getDoctorProfile(userId);

    if (!existingProfile) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Doctor profile doesn't exists"
        );
    }

    if (data?.licenseNumber !== undefined) {
        try {
            const verification = await userService.VerifyDoctorLicense(
                userId,
                data.licenseNumber
            );

            if (!verification.is_verified) {
                throw new APIError(
                    STATUS_CODES.FORBIDDEN,
                    "Doctor license verification failed"
                );
            }
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Doctor license verification failed";

            throw new APIError(
                STATUS_CODES.FORBIDDEN,
                message
            );
        }
    }

    const {
        clinicAddress,
        latitude,
        longitude,
        offlineConsultationEnabled,
        onlineConsultationEnabled,
        offlineConsultationFee,
        onlineConsultationFee,
        ...professionalInfoBody
    } = data;

    const clinicInfoBody = {
        ...(clinicAddress !== undefined && { clinicAddress }),
        ...(latitude !== undefined && { latitude }),
        ...(longitude !== undefined && { longitude }),
        ...(offlineConsultationEnabled !== undefined && { offlineConsultationEnabled }),
        ...(onlineConsultationEnabled !== undefined && { onlineConsultationEnabled }),
        ...(offlineConsultationFee !== undefined && { offlineConsultationFee }),
        ...(onlineConsultationFee !== undefined && { onlineConsultationFee }),
    };

    let clinicInfoData =
        Object.keys(clinicInfoBody).length > 0 ? clinicInfoBody : null;
    const professionalInfoData =
        Object.keys(professionalInfoBody).length > 0 ? professionalInfoBody : null;

    const independentPracticeEnabled =
        professionalInfoData?.independentPracticeEnabled ??
        existingProfile?.independentPracticeEnabled;

    if (!independentPracticeEnabled) {
        clinicInfoData = null;
    }

    if (!professionalInfoData && !clinicInfoData) {
        throw new APIError(
            STATUS_CODES.BAD_REQUEST,
            "At least one field must be provided for update",
        );
    }

    const {
        professionalInfo,
        clinicInfo
    } = await doctorRepository.updateDoctorProfile(userId, existingProfile.id, professionalInfoData, clinicInfoData);

    const redisClient = getRedisClient();
    const redisKey = REDIS_KEYS.doctorProfile(userId);
    try {
        await retry(async () => {
            const cachedData = await redisClient.get(redisKey);

            const existingData = cachedData
                ? JSON.parse(cachedData)
                : {
                    professionalInfo: null,
                    clinicInfo: null
                };

            const updatedData = {
                professionalInfo:
                    professionalInfo ??
                    existingProfile ??
                    existingData.professionalInfo,

                clinicInfo
            };

            await redisClient.set(
                redisKey,
                JSON.stringify(updatedData),
                { EX: 1800 }
            );
        }, 3, 2000, "Cache update doctor profile in Redis");

    } catch (error) {
        console.error("Failed to cache doctor profile", error);
    }

    return {
        professionalInfo:
            professionalInfo ?? existingProfile,
        clinicInfo
    }
}