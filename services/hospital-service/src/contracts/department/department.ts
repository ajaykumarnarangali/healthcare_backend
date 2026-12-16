import { initContract } from "@ts-rest/core";
import * as deptSchema from "./schema.js";

const c = initContract();
const BASIC_ENDPOINT = "/api/hospitals" as const;

export const deptContract = c.router({
    getDepartments: {
        method: "GET",
        path: `${BASIC_ENDPOINT}/departments`,
        responses: {
            201: deptSchema.getDeptResponse
        }
    },
    createDepartment: {
        method: "POST",
        path: `${BASIC_ENDPOINT}/department`,
        body: deptSchema.createDeptSchema,
        responses: {
            201: deptSchema.createDeptResponse
        }
    },
    updateDepartment: {
        method: "PATCH",
        path: `${BASIC_ENDPOINT}/department/:departmentId`,
        pathParams: deptSchema.departmentIdSchema,
        body: deptSchema.updateDeptSchema,
        responses: {
            200: deptSchema.updateDeptResponse
        }
    },
    getDepartmentDirectory: {
        method: "GET",
        path: `${BASIC_ENDPOINT}/departments/directory`,
        responses: {
            200: deptSchema.getDepartmentDirectoryResponse,
        }
    },
})