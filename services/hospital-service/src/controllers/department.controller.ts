import { APIError } from "../error/APIError.js";
import { STATUS_CODES, type UserRole } from "../constants/index.js";
import * as deptService from "../services/department.service.js";
import
type {
    DeptCreationReq,
    DeptUpdationReq,
    EmptyRequest,
    GetDepartmentDirectoryReq
} from "../contracts/department/types.js";
import { getDepartmentDirectoryQuerySchema } from "../contracts/department/schema.js";


export async function getDepartments(req: EmptyRequest) {
    const { userId } = req.user!;

    const deptData = await deptService.getDepartments(userId);

    return {
        status: STATUS_CODES.CREATED,
        body: {
            success: true,
            message: "Department created successfully",
            data: deptData
        }
    };
}

export async function createDepartment(req: DeptCreationReq) {
    const { userId } = req.user!;
    const payLoad = req.body;

    const deptData = await deptService.createDepartment(userId, payLoad);

    return {
        status: STATUS_CODES.CREATED,
        body: {
            success: true,
            message: "Department created successfully",
            data: deptData
        }
    };
}

export async function updateDepartment(req: DeptUpdationReq) {
    const { userId } = req.user!;
    const { departmentId } = req.params;
    const payLoad = req.body;

    const deptData = await deptService.updateDepartment(userId, departmentId, payLoad);

    return {
        status: STATUS_CODES.CREATED,
        body: {
            success: true,
            message: "Department updated successfully",
            data: deptData
        }
    };
}

export async function getDepartmentDirectory(req: GetDepartmentDirectoryReq) {
    const { userId } = req.user!
    const query = req.query;
    const result = getDepartmentDirectoryQuerySchema.parse(query);

    const { departments, pagination } = await deptService.getDepartmentDirectory(userId, result);
    return {
        status: STATUS_CODES.OK,
        body: {
            success: true,
            message: "departments fetched successfully",
            data: {
                departments,
                pagination
            }
        }
    };
}