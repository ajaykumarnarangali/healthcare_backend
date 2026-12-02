import type { createDoctorProfileBody } from "../contracts/schema.js";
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

type ProfessionalData = Omit<
    createDoctorProfileBody,
    | "clinicAddress"
    | "latitude"
    | "longitude"
    | "onlineConsultationEnabled"
    | "offlineConsultationEnabled"
>;

type ClinicData = Pick<
    createDoctorProfileBody,
    | "clinicAddress"
    | "latitude"
    | "longitude"
    | "onlineConsultationEnabled"
    | "offlineConsultationEnabled"
>;

export async function createProfile(
    userId: string,
    professionalData: ProfessionalData,
    clinicData: ClinicData | null
) {

    const pool = getPool();
    const client = await pool.connect();
    try {

        await client.query("BEGIN");

        const query1 = `
            INSERT INTO doctor_professional_info (
                user_id,
                license_number,
                experience_years,
                specialization,
                qualification,
                bio,
                independent_practice_enabled,
                license_verified
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING
                id,
                license_number AS "licenseNumber",
                experience_years AS "experienceYears",
                specialization,
                qualification,
                bio,
                independent_practice_enabled AS "independentPracticeEnabled";
        `;

        const values1 = [
            userId,
            professionalData.licenseNumber,
            professionalData.experienceYears,
            professionalData.specialization,
            professionalData.qualification,
            professionalData.bio ?? null,
            professionalData.independentPracticeEnabled,
            true
        ];

        const result = await client.query(query1, values1);

        const professionalInfo = result.rows[0];
        let clinicInfo = null;

        if (clinicData) {
           const query2 = `
                INSERT INTO doctor_clinic_details (
                    doctor_professional_info_id,
                    address,
                    latitude,
                    longitude,
                    offline_consultation_enabled,
                    online_consultation_enabled
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING
                    address AS "clinicAddress",
                    latitude,
                    longitude,
                    offline_consultation_enabled AS "offlineConsultationEnabled",
                    online_consultation_enabled AS "onlineConsultationEnabled";
            `;
            const values2 = [
                professionalInfo.id,
                clinicData.clinicAddress,
                clinicData.latitude ?? null,
                clinicData.longitude ?? null,
                clinicData.offlineConsultationEnabled ?? false,
                clinicData.onlineConsultationEnabled ?? false
            ];

            const result = await client.query(query2, values2);
            clinicInfo = result.rows[0];
        }
        await client.query("COMMIT");

        return {
            professionalInfo,
            clinicInfo
        }
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        await client.release();
    }
}