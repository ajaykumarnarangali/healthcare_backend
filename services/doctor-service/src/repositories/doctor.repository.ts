import { getPool } from "../loaders/postgresLoader.js";


export async function getDoctorProfile(userId: string) {
    const pool = getPool();
    const query = `
        SELECT
            id,
            user_id AS "userId",
            license_number AS "licenseNumber",
            license_verified AS "licenseVerified",
            specialization,
            qualification,
            bio,
            independent_practice_enabled AS "independentPracticeEnabled"
        FROM doctor_professional_info
        WHERE user_id = $1
        LIMIT 1;
     `

    const result = await pool.query(query, [userId]);

    return result.rows[0] ?? null;
}