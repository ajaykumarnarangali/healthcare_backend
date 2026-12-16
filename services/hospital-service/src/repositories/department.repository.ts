import { getPool } from "../loaders/postgresLoader.js";
import type { DeptCreationBody, DeptUpdationBody } from "../contracts/department/schema.js";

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
    excludeDeptId?: string;
}

export async function isDepartmentExist(params: DepartmentExistParams) {
    const pool = getPool();

    const { hospitalId, name, excludeDeptId } = params;

    const query = `
        SELECT 1
        FROM hospital_departments
        WHERE hospital_id = $1
        AND LOWER(name) = LOWER($2)
        AND ($3::UUID IS NULL OR id != $3)
        LIMIT 1
    `;

    const result = await pool.query(query, [
        hospitalId,
        name.trim(),
        excludeDeptId ?? null
    ]);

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
        RETURNING
            id,
            hospital_id AS "hospitalId",
            name,
            description,
            status,
            created_at AS "createdAt",
            updated_at AS "updatedAt"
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

export async function findDepartmentByIdAndHospitalId(
    hospitalId: string,
    deptId: string
) {
    const pool = getPool();

    const query = `
        SELECT id, name, description, status
        FROM hospital_departments
        WHERE hospital_id = $1
        AND id = $2
        LIMIT 1
    `;

    const result = await pool.query(query, [hospitalId, deptId]);

    return result.rows[0] ?? null;
}

export async function updateDepartment(deptId: string, hospitalId: string, payLoad: DeptUpdationBody) {
    const pool = getPool();

    const query = `
        UPDATE hospital_departments
        SET
            name = COALESCE($1, name),
            description = COALESCE($2, description),
            status = COALESCE($3, status),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        AND hospital_id = $5
        RETURNING
            id,
            hospital_id AS "hospitalId",
            name,
            description,
            status,
            created_at AS "createdAt",
            updated_at AS "updatedAt"
    `;

    const values = [
        payLoad.name ?? null,
        payLoad.description ?? null,
        payLoad.status ?? null,
        deptId,
        hospitalId
    ];

    const result = await pool.query(query, values);
    return result.rows[0] ?? null;
}

export async function getDepartments(hospitalId: string) {
    const pool = getPool();

    const query = `
        SELECT
            d.id AS "departmentId",
            d.name AS "departmentName",
            d.status AS "departmentStatus",
            d.description AS "departmentDesc",
            COUNT(dh.doctor_id) AS "doctorCount"
        FROM hospital_departments d
        LEFT JOIN doctor_hospitals dh
            ON dh.department_id = d.id
            AND dh.hospital_id = d.hospital_id
            AND dh.status = 'ACTIVE'
        WHERE d.hospital_id = $1
        GROUP BY d.id ,d.name ,d.description,d.status ,d.hospital_id;
    `

    const values = [hospitalId];
    const result = await pool.query(query, values);

    return result.rows;
}

export type UpdatedDepartmentDirectoryQuery = {
    search: string;
    page: number;
    limit: number;
};

export async function getDepartmentDirectory(
    hospitalId: string,
    queryParam: UpdatedDepartmentDirectoryQuery
) {
    const pool = getPool();
    const { limit, page, search } = queryParam;

    const query = `
        SELECT id, name
        FROM hospital_departments
        WHERE hospital_id = $1
        AND (
            $2 = '%'
            OR name ILIKE $2
        )
        AND status = 'ACTIVE'
        LIMIT $3
        OFFSET $4
    `;

    const offset = (page - 1) * limit;
    const values = [hospitalId, search, limit + 1, offset];

    const result = await pool.query(query, values);

    return result.rows;
}