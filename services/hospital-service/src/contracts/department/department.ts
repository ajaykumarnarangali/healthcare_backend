import { initContract } from "@ts-rest/core";
import * as deptSchema from "./schema.js";

const c = initContract();
const BASIC_ENDPOINT = "/api/hospitals" as const;

export const deptContract = c.router({
    createDepartment: {
        method: "POST",
        path: `${BASIC_ENDPOINT}/department`,
        body: deptSchema.createDeptSchema,
        responses: {
            201: deptSchema.createDeptResponse
        }
    }
})