import { getRedisClient } from "../loaders/redisLoader.js";
import { APIError } from "../error/APIError.js";
import { retry } from "../utils/retry.js";
import { NOTIFICATION_TYPES } from "../constants/notification.constant.js";
import { uploadImage, deleteImage } from "../utils/imageUpload.js";
import * as hospitalRepository from "../repositories/hospital.repository.js";
import * as deptRepository from "../repositories/department.repository.js";
import * as userGrpcService from "../services/user.grpc.service.js";
import { logger } from "../utils/logger.js";
import {
    STATUS_CODES, type UserRole,
    REDIS_KEYS, RABBITMQ_EXCHANGE,
    RABBITMQ_ROUTING_KEYS
} from "../constants/index.js";
import {
    type HospitalCreationBody,
    type HospitalUpdaionBody,
    type GetHospitalsPathParam,
    type GetHospitalsSummaryPathParam,
    type AssignDoctor
} from "../contracts/hospital/schema.js";
import { getRabbitMQChannel } from "../loaders/queueLoader.js";

interface HospitalCreationData extends HospitalCreationBody {
    image_url?: string;
    image_public_id?: string;
}

export async function createHospital(hospitalData: HospitalCreationBody, hospitalImage?: Express.Multer.File) {

    const hospitalCreationData: HospitalCreationData = { ...hospitalData };
    let publicImageUrl: string | undefined;

    const isHospitalExist = await hospitalRepository.findHospitalByEmail(hospitalData.email);
    if (isHospitalExist) {
        throw new APIError(STATUS_CODES.CONFLICT, "Hospital already exist");
    }

    if (hospitalImage) {
        const { secure_url, public_id } = await retry(
            () => uploadImage(hospitalImage.buffer, "healthcare/hospitals"),
            3,
            3000,
            "Hospital image upload"
        );
        hospitalCreationData.image_url = secure_url;
        hospitalCreationData.image_public_id = public_id;
        publicImageUrl = public_id;
    }

    try {

        const hospital = await hospitalRepository.createHospital(hospitalCreationData);

        const redisClient = getRedisClient();
        const redisKey = REDIS_KEYS.HOSPITAL_COUNT;
        await retry(
            () => redisClient.incr(redisKey),
            3,
            2000,
            "incrementing hospital count"
        );

        logger.info(
            { hospitalId: hospital.id, email: hospital.email },
            "Hospital created successfully"
        );

    } catch (error) {
        logger.error(
            { err: error, email: hospitalCreationData.email },
            "Failed to create hospital"
        );

        if (publicImageUrl) {
            try {
                await retry(
                    () => deleteImage(publicImageUrl!),
                    3,
                    3000,
                    "Hospital image deletion"
                );
            } catch (cleanupError) {
                logger.error(
                    { err: cleanupError, publicImageUrl },
                    "Failed to delete hospital image during cleanup"
                );
            }
        }

        throw error;
    }
}

interface HospitalUpdationData extends HospitalUpdaionBody {
    image_url?: string;
    image_public_id?: string;
}
export async function updateHospital(hospitalId: string, hospitalData: HospitalUpdationData,
    hospitalImage?: Express.Multer.File) {

    const hospitalUpdationData: HospitalUpdationData = { ...hospitalData };

    const isHospitalExist = await hospitalRepository.findHospitalById(hospitalId);
    if (!isHospitalExist) {
        throw new APIError(STATUS_CODES.NOT_FOUND, "Hospital is not exist");
    }

    let newPublicImageId: string | undefined;
    let oldImagePublicId: string | undefined = isHospitalExist.image_public_id ?? undefined;

    if (hospitalImage) {
        const { secure_url, public_id } = await retry(
            () => uploadImage(hospitalImage.buffer, "healthcare/hospitals"),
            3,
            3000,
            "Hospital image upload"
        );
        hospitalUpdationData.image_url = secure_url;
        hospitalUpdationData.image_public_id = public_id;
        newPublicImageId = public_id;
    }

    try {
        const updatedHospital = await hospitalRepository.updateHospital(
            hospitalId,
            hospitalUpdationData
        );

        if (!updatedHospital) {
            throw new APIError(
                STATUS_CODES.NOT_FOUND,
                'Hospital not found or update failed'
            );
        }
    } catch (error) {
        if (newPublicImageId) {
            try {
                await retry(
                    () => deleteImage(newPublicImageId),
                    3,
                    3000,
                    "New hospital image cleanup after update failure"
                );
            } catch (cleanupError) {
                logger.error(
                    { cleanupError, newPublicImageId },
                    'Failed to clean up New Cloudinary image after Hospital updation failure'
                );
            }
        }
        throw error;
    }

    if (oldImagePublicId && newPublicImageId) {
        try {
            await retry(
                () => deleteImage(oldImagePublicId),
                3,
                3000,
                "Old hospital image cleanup after update success"
            );
        } catch (cleanupError) {
            logger.error(
                { cleanupError, oldImagePublicId },
                'Failed to clean up old Cloudinary image after hospital update'
            );
        }
    }
}

export async function getHospital(hospitalId: string, role: UserRole) {

    // TODO: Verify HOSPITAL_ADMIN hospital assignment.
    // TODO: Verify DOCTOR hospital association.

    const status: string | null =
        role === "PATIENT" ? "ACTIVE" : null;

    const hospitalDetails = await hospitalRepository.getHospitalDetailsById(hospitalId, status);
    if (!hospitalDetails) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Hospital not found"
        );
    }

    return hospitalDetails;
}

export async function getHospitals(query: GetHospitalsPathParam) {
    const {
        search,
        sortBy,
        sortOrder,
        limit,
        page,
        status
    } = query;

    let searchTerm = "%";

    if (search) {
        searchTerm = `%${search}%`;
    }
    const allowedSortColumns = ["name", "city", "created_at"] as const;
    const allowedSortOrders = ["ASC", "DESC"] as const;


    if (!allowedSortColumns.includes(sortBy)) {
        throw new APIError(STATUS_CODES.BAD_REQUEST, "Invalid sort column");
    }

    if (!allowedSortOrders.includes(sortOrder)) {
        throw new APIError(STATUS_CODES.BAD_REQUEST, "Invalid sort order");
    }

    type UpdatedHospitalQuery = Omit<GetHospitalsPathParam, "page" | "limit"> & {
        page: number;
        limit: number;
    };
    const updatedQuery: UpdatedHospitalQuery = {
        ...query,
        search: searchTerm,
        limit: Number(limit) || 10,
        page: Number(page) || 1,
        status: status || "ALL"
    };

    const redisClient = getRedisClient();
    const redisKey = REDIS_KEYS.HOSPITAL_COUNT;

    let hospitalCount: number | null = await retry(
        async () => {
            const value = await redisClient.get(redisKey);
            const parsedCount = value === null ? null : Number(value);

            return parsedCount !== null && Number.isFinite(parsedCount)
                ? parsedCount
                : null;
        },
        3,
        2000,
        "getting total hospital count"
    );

    if (hospitalCount === null) {
        hospitalCount = await hospitalRepository.getHospitalCount();

        await retry(
            () => redisClient.set(redisKey, Number(hospitalCount), { EX: 604800 }),
            3,
            2000,
            "caching total hospital count"
        );
    }

    const [hospitalsResult, countResult] = await Promise.allSettled([
        hospitalRepository.getHospitalsByQuery(updatedQuery),
        hospitalRepository.getHospitalCountByQuery(updatedQuery)
    ]);

    if (hospitalsResult.status === "rejected") {
        throw new APIError(
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            "Failed to fetch hospitals"
        );
    }

    if (countResult.status === "rejected") {
        throw new APIError(
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            "Failed to fetch hospital count"
        );
    }

    const hospitalsData = hospitalsResult.value;
    const filteredHospitalCount = countResult.value;
    const totalPages = filteredHospitalCount
        ? Math.ceil(filteredHospitalCount / updatedQuery.limit)
        : 0;

    return {
        hospitals: hospitalsData,
        pagination: {
            totalRecords: hospitalCount,
            totalQueryMatchRecords: filteredHospitalCount,
            totalPages,
            currentPage: updatedQuery.page,
            limit: updatedQuery.limit
        }
    };
}

export async function getHospitalsSummary(query: GetHospitalsSummaryPathParam) {
    const { limit, page, search } = query;
    let searchTerm = "%";

    if (search) {
        searchTerm = `%${search}%`;
    }

    type UpdatedHospitalSummaryQuery = Omit<GetHospitalsSummaryPathParam, "page" | "limit"> & {
        page: number;
        limit: number;
    };
    const updatedQuery: UpdatedHospitalSummaryQuery = {
        search: searchTerm,
        limit: Number(limit) || 10,
        page: Number(page) || 1
    };
    const { hospital_ids } = await userGrpcService.getAdminAssociatedHospIds();

    const hospitalsData = await hospitalRepository.getHospitalSummaryByQuery(updatedQuery, hospital_ids);
    const hasNextPage = hospitalsData.length === updatedQuery.limit;

    return {
        hospitals: hospitalsData,
        pagination: {
            currentPage: updatedQuery.page,
            limit: updatedQuery.limit,
            hasNextPage
        }
    }
}

export async function assignDoctor(userId: string, payLoad: AssignDoctor) {

    const hospitalId = await deptRepository.getHospitalIdByUserId(userId);

    if (!hospitalId) {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "You are not authorized to manage a hospital"
        );
    }
    const [
        hospital,
        assigningUserDetails,
        department,
        doctorProfile
    ] = await Promise.all([
        hospitalRepository.findHospitalById(hospitalId),
        userGrpcService.getUser(payLoad.doctorId),
        deptRepository.findDepartmentByIdAndHospitalId(
            hospitalId,
            payLoad.departmentId
        ),
        userGrpcService.checkDoctorProfile(payLoad.doctorId)
    ]);

    if (!hospital) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Hospital not found"
        );
    }

    if (hospital.status !== "ACTIVE") {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "Cannot access departments of an inactive hospital"
        );
    }

    if (!assigningUserDetails?.user_id) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Doctor not found"
        );
    }

    if (assigningUserDetails.role !== "DOCTOR") {
        throw new APIError(
            STATUS_CODES.BAD_REQUEST,
            "Selected user is not a doctor"
        );
    }

    if (assigningUserDetails.status !== "ACTIVE") {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "Doctor account is inactive"
        );
    }

    if (!doctorProfile.profile_completed) {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "Doctor professional profile is not completed"
        );
    }

    if (!department) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Department not found in this hospital"
        );
    }

    if (department.status !== "ACTIVE") {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "Cannot assign a doctor to an inactive department"
        );
    }

    const existingAssignment =
        await hospitalRepository.findDoctorAssignment(
            payLoad.doctorId,
            hospitalId,
            payLoad.departmentId
        );

    if (existingAssignment) {
        throw new APIError(
            STATUS_CODES.CONFLICT,
            "Doctor is already assigned to this department at this hospital"
        );
    }

    let assignedData;
    try {
        assignedData = await hospitalRepository.assignDoctor(
            payLoad,
            hospitalId
        );
    } catch (error: any) {
        if (error.code === "23505") {
            throw new APIError(
                STATUS_CODES.CONFLICT,
                "Doctor is already assigned to this department at this hospital"
            );
        }

        throw error;
    }

    const eventId = crypto.randomUUID();
    const notificationMessageBody = {
        eventId,
        recipientId: payLoad.doctorId,
        actorId: userId,
        title: "New Hospital Assignment",
        content: `You have been assigned to ${hospital.name} in the ${department.name} department.`,
        notification_type: NOTIFICATION_TYPES.ASSIGNMENT.DOCTOR_ASSIGNED
    }

    try {
        const rabbitChannel = getRabbitMQChannel();

        await retry(
            () =>
                rabbitChannel.publish(
                    RABBITMQ_EXCHANGE,
                    RABBITMQ_ROUTING_KEYS.IN_APP_NOTIFICATION,
                    Buffer.from(JSON.stringify(notificationMessageBody)),
                    { persistent: true }
                ),
            3,
            2000,
            "Publish doctor assignment notification"
        );
    } catch (error) {
        logger.error(
            { err: error, eventId, doctorId: payLoad.doctorId },
            "Failed to publish doctor assignment notification"
        );
    }

    return assignedData;
}

export async function removeDoctorAssignment(
    userId: string,
    assignmentId: string
) {
    const hospitalId = await deptRepository.getHospitalIdByUserId(userId);

    if (!hospitalId) {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "You are not authorized to manage a hospital"
        );
    }

    const hospital = await hospitalRepository.findHospitalById(hospitalId);

    if (!hospital) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Hospital not found"
        );
    }

    if (hospital.status !== "ACTIVE") {
        throw new APIError(
            STATUS_CODES.FORBIDDEN,
            "Cannot manage assignments of an inactive hospital"
        );
    }

    const deletedAssignment =
        await hospitalRepository.removeDoctorAssignment(
            assignmentId,
            hospitalId
        );

    if (!deletedAssignment) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Doctor assignment not found"
        );
    }

    const eventId = crypto.randomUUID();
    const notificationMessageBody = {
        eventId,
        recipientId: deletedAssignment.doctorId,
        actorId: userId,
        title: "Hospital Assignment Removed",
        content: `You have been removed from ${hospital.name}.`,
        notification_type: NOTIFICATION_TYPES.ASSIGNMENT.DOCTOR_REMOVED
    };

    try {
        const rabbitChannel = getRabbitMQChannel();

        await retry(
            () =>
                rabbitChannel.publish(
                    RABBITMQ_EXCHANGE,
                    RABBITMQ_ROUTING_KEYS.IN_APP_NOTIFICATION,
                    Buffer.from(JSON.stringify(notificationMessageBody)),
                    { persistent: true }
                ),
            3,
            2000,
            "Publish doctor remove assignment notification"
        );
    } catch (error) {
        logger.error(
            { err: error, eventId, doctorId: deletedAssignment.doctorId },
            "Failed to publish doctor remove assignment notification"
        );
    }

    return true;
}