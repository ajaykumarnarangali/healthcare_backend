import { getPool } from "../loaders/postgresLoader.js";
import type { DeptCreationBody } from "../contracts/department/schema.js";

export async function getHospitalIdByUserId(userId: string) {
    const pool = getPool();

    const query = `
        SELECT hospital_id
        FROM hospital_admins
        WHERE user_id = $1
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0]?.hospital_id ?? null;
}

interface DepartmentExistParams {
    hospitalId: string;
    name: string;
}
export async function isDepartmentExist(params: DepartmentExistParams) {
    const pool = getPool();

    const { hospitalId, name } = params;

    const query = `
        SELECT 1
        FROM hospital_departments
        WHERE hospital_id = $1
        AND LOWER(name) = LOWER($2)
        LIMIT 1
    `;

    const result = await pool.query(query, [hospitalId, name.trim()]);

    return result.rowCount! > 0;
}


export async function createDepartment(hospitalId: string, payload: DeptCreationBody) {

    const pool = getPool();

    const query = `
        INSERT INTO hospital_departments (
            hospital_id,
            name,
            description,
            status
        )
        VALUES ($1, $2, $3, $4)
        RETURNING id, hospital_id, name, description, status, created_at
    `;

    const values = [
        hospitalId,
        payload.name,
        payload.description ?? null,
        payload.status ?? "ACTIVE"
    ]

    const result = await pool.query(query, values);
    return result.rows[0];
}