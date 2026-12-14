import { APIError } from "../error/APIError.js";
import { STATUS_CODES, type UserRole } from "../constants/index.js";
import * as deptService from "../services/department.service.js";
import
type {
    DeptCreationReq,
    DeptUpdationReq,
    EmptyRequest
} from "../contracts/department/types.js";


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