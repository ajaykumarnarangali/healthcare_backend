import { APIError } from "../error/APIError.js";
import { retry } from "../utils/retry.js";
import { logger } from "../utils/logger.js";
import * as deptRepository from "../repositories/department.repository.js";
import * as hospitalRepository from "../repositories/hospital.repository.js";
import { STATUS_CODES, type UserRole, REDIS_KEYS } from "../constants/index.js";
import type {
    DeptCreationBody,
    DeptUpdationBody,
    GetDepartmentDirectoryQuery
} from "../contracts/department/schema.js";
import { getRedisClient } from "../loaders/redisLoader.js";


export async function getDepartments(userId: string) {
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
        return [];
    }

    const redisClient = getRedisClient();
    const cacheKey = REDIS_KEYS.HOSPITAL_DEPARTMENTS(hospitalId);

    try {
        const cached = await retry(
            () => redisClient.get(cacheKey),
            3,
            2000,
            "Get hospital departments cache"
        );

        if (cached) {
            return JSON.parse(cached);
        }
    } catch (error) {
        logger.error({ error, hospitalId }, "Failed to get department cache");
    }

    const deptData = await deptRepository.getDepartments(hospitalId);

    try {
        await retry(
            () => redisClient.set(cacheKey, JSON.stringify(deptData), {
                EX: 1800
            }),
            3,
            2000,
            "Set hospital departments cache"
        );
    } catch (error) {
        logger.error({ error, hospitalId }, "Failed to set department cache");
    }

    return deptData;
}

export async function createDepartment(userId: string, payLoad: DeptCreationBody) {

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
            "Cannot create departments for an inactive hospital"
        );
    }

    const isDepartmentExist =
        await deptRepository.isDepartmentExist({ hospitalId, name: payLoad.name });

    if (isDepartmentExist) {
        throw new APIError(
            STATUS_CODES.CONFLICT,
            "Department already exists in this hospital"
        );
    }

    let deptData;
    try {
        deptData = await deptRepository.createDepartment(hospitalId, payLoad);
    } catch (error) {
        logger.error({ error, hospitalId }, "Failed to create department");
        throw error;
    }

    const redisClient = getRedisClient();
    try {
        await retry(
            () => redisClient.del(REDIS_KEYS.HOSPITAL_DEPARTMENTS(hospitalId)),
            3,
            2000,
            "Invalidate hospital department cache"
        );
    } catch (error) {
        logger.error({ error, hospitalId }, "Failed to invalidate department cache");
    }

    return deptData;
}

export async function updateDepartment(userId: string, deptId: string, payLoad: DeptUpdationBody) {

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
            "Cannot create departments for an inactive hospital"
        );
    }

    const isDeptUnderHospital =
        await deptRepository.findDepartmentByIdAndHospitalId(hospitalId, deptId);

    if (!isDeptUnderHospital) {
        throw new APIError(
            STATUS_CODES.NOT_FOUND,
            "Department not found"
        );
    }

    if (payLoad.name) {
        const isDepartmentExist =
            await deptRepository.isDepartmentExist({
                hospitalId,
                name: payLoad.name,
                excludeDeptId: deptId
            });

        if (isDepartmentExist) {
            throw new APIError(
                STATUS_CODES.CONFLICT,
                "Department already exists in this hospital"
            );
        }
    }

    let deptData;
    try {
        deptData = await deptRepository.updateDepartment(deptId, hospitalId, payLoad);
        if (!deptData) {
            throw new APIError(STATUS_CODES.NOT_FOUND, "Department not found");
        }
    } catch (error) {
        logger.error({ error, hospitalId }, "Failed to update department");
        throw error;
    }

    const redisClient = getRedisClient();
    try {
        await retry(
            () => redisClient.del(REDIS_KEYS.HOSPITAL_DEPARTMENTS(hospitalId)),
            3,
            2000,
            "Invalidate hospital department cache"
        );
    } catch (error) {
        logger.error({ error, hospitalId }, "Failed to invalidate department cache");
    }

    return deptData;
}

export async function getDepartmentDirectory(userId: string, query: GetDepartmentDirectoryQuery) {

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
            "Cannot access departments of an inactive hospital"
        );
    }

    const { page, search } = query;

    const searchTerm = search ? `%${search}%` : "%";

    type UpdatedQuery = {
        search: string;
        page: number;
        limit: number;
    };
    const updatedQuery: UpdatedQuery = {
        search: searchTerm,
        page: Math.max(Number(page) || 1, 1),
        limit: Math.min(Math.max(Number(query.limit) || 10, 1), 50)
    };

    const departments = await deptRepository.getDepartmentDirectory(
        hospitalId,
        updatedQuery
    );
    const hasNext = departments.length > updatedQuery.limit;

    if (hasNext) {
        departments.pop();
    }

    return {
        departments,
        pagination: {
            hasNext,
            currentPage: updatedQuery.page,
            limit: updatedQuery.limit
        }
    };
}