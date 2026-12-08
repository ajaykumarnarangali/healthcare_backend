import { getPool } from "../loaders/postgresLoader.js";
import type {
    createDoctorProfileBody,
    udpateDoctorProfileBody
} from "../contracts/schema.js";
import { APIError } from "../error/APIError.js";
import { STATUS_CODES } from "../constants/statusCodes.js";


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
    | "onlineConsultationFee"
    | "offlineConsultationFee"
>;

type ClinicData = Pick<
    createDoctorProfileBody,
    | "clinicAddress"
    | "latitude"
    | "longitude"
    | "onlineConsultationEnabled"
    | "offlineConsultationEnabled"
    | "onlineConsultationFee"
    | "offlineConsultationFee"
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
                    online_consultation_enabled,
                    offline_consultation_fee,
                    online_consultation_fee
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                RETURNING
                    address AS "clinicAddress",
                    latitude,
                    longitude,
                    offline_consultation_enabled AS "offlineConsultationEnabled",
                    online_consultation_enabled AS "onlineConsultationEnabled",
                    offline_consultation_fee AS "offlineConsultationFee",
                    online_consultation_fee AS "onlineConsultationFee";
            `;

            const values2 = [
                professionalInfo.id,
                clinicData.clinicAddress,
                clinicData.latitude ?? null,
                clinicData.longitude ?? null,
                clinicData.offlineConsultationEnabled ?? false,
                clinicData.onlineConsultationEnabled ?? false,
                clinicData.offlineConsultationFee ?? null,
                clinicData.onlineConsultationFee ?? null,
            ];

            const result = await client.query(query2, values2);
            clinicInfo = {
                ...result.rows[0],
                latitude: result.rows[0].latitude !== null
                    ? Number(result.rows[0].latitude)
                    : null,
                longitude: result.rows[0].longitude !== null
                    ? Number(result.rows[0].longitude)
                    : null,
                offlineConsultationFee: result.rows[0].offlineConsultationFee !== null
                    ? Number(result.rows[0].offlineConsultationFee)
                    : null,
                onlineConsultationFee: result.rows[0].onlineConsultationFee !== null
                    ? Number(result.rows[0].onlineConsultationFee)
                    : null,
            };
        }
        await client.query("COMMIT");

        return {
            professionalInfo,
            clinicInfo
        }
    } catch (error) {
        try {
            await client.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Transaction rollback failed:", rollbackError);
        }

        throw error;
    } finally {
        await client.release();
    }
}

export async function getFullDoctorProfile(userId: string) {
    const pool = getPool();

    const query = `
        SELECT
            dpi.id,
            dpi.user_id AS "userId",
            dpi.license_number AS "licenseNumber",
            dpi.license_verified AS "licenseVerified",
            dpi.experience_years AS "experienceYears",
            dpi.specialization,
            dpi.qualification,
            dpi.bio,
            dpi.independent_practice_enabled AS "independentPracticeEnabled",

            dcd.address AS "clinicAddress",
            dcd.latitude,
            dcd.longitude,
            dcd.offline_consultation_enabled AS "offlineConsultationEnabled",
            dcd.online_consultation_enabled AS "onlineConsultationEnabled",
            dcd.offline_consultation_fee AS "offlineConsultationFee",
            dcd.online_consultation_fee AS "onlineConsultationFee"

        FROM doctor_professional_info dpi
        LEFT JOIN doctor_clinic_details dcd
            ON dcd.doctor_professional_info_id = dpi.id

        WHERE dpi.user_id = $1
        LIMIT 1;
    `;

    const result = await pool.query(query, [userId]);

    if (!result.rows.length) {
        return {
            professionalInfo: null,
            clinicInfo: null,
        };
    }

    const row = result.rows[0];

    return {
        professionalInfo: {
            id: row.id,
            userId: row.userId,
            licenseNumber: row.licenseNumber,
            licenseVerified: row.licenseVerified,
            experienceYears: row.experienceYears,
            specialization: row.specialization,
            qualification: row.qualification,
            bio: row.bio,
            independentPracticeEnabled: row.independentPracticeEnabled,
        },
        clinicInfo: row.clinicAddress !== null ? {
            clinicAddress: row.clinicAddress,
            latitude: row.latitude !== null ? Number(row.latitude) : null,
            longitude: row.longitude !== null ? Number(row.longitude) : null,
            offlineConsultationEnabled: row.offlineConsultationEnabled,
            onlineConsultationEnabled: row.onlineConsultationEnabled,
            offlineConsultationFee: row.offlineConsultationFee !== null
                ? Number(row.offlineConsultationFee)
                : null,
            onlineConsultationFee: row.onlineConsultationFee !== null
                ? Number(row.onlineConsultationFee)
                : null,
        } : null,
    };
}


type ProfessionalUpdateData = Omit<
    udpateDoctorProfileBody,
    | "clinicAddress"
    | "latitude"
    | "longitude"
    | "onlineConsultationEnabled"
    | "offlineConsultationEnabled"
    | "onlineConsultationFee"
    | "offlineConsultationFee"
>;
type ClinicUpdateData = Pick<
    udpateDoctorProfileBody,
    | "clinicAddress"
    | "latitude"
    | "longitude"
    | "onlineConsultationEnabled"
    | "offlineConsultationEnabled"
    | "onlineConsultationFee"
    | "offlineConsultationFee"
>;

export async function updateDoctorProfile(
    userId: string,
    pinfoId: string,
    professionalData: ProfessionalUpdateData | null,
    clinicData: ClinicUpdateData | null
) {

    const pool = getPool();
    const client = await pool.connect();

    let professionalInfo = null;
    let clinicInfo = null;

    try {
        await client.query("BEGIN");

        const pInfoQuery = `
            UPDATE doctor_professional_info
            SET
                specialization = COALESCE($1, specialization),
                qualification = COALESCE($2, qualification),
                experience_years = COALESCE($3, experience_years),
                license_number = COALESCE($4, license_number),
                independent_practice_enabled = COALESCE($5, independent_practice_enabled),
                bio = COALESCE($6, bio)
            WHERE user_id = $7
            RETURNING
                id,
                experience_years AS "experienceYears",
                specialization,
                qualification,
                bio,
                license_number AS "licenseNumber",
                independent_practice_enabled AS "independentPracticeEnabled";
        `;

        const pInfoValues = [
            professionalData?.specialization ?? null,
            professionalData?.qualification ?? null,
            professionalData?.experienceYears ?? null,
            professionalData?.licenseNumber ?? null,
            professionalData?.independentPracticeEnabled ?? null,
            professionalData?.bio ?? null,
            userId
        ]

        const cInfoSelectQuery = `
            SELECT
                id,
                address AS "clinicAddress",
                latitude,
                longitude,
                online_consultation_enabled AS "onlineConsultationEnabled",
                offline_consultation_enabled AS "offlineConsultationEnabled",
                online_consultation_fee AS "onlineConsultationFee",
                offline_consultation_fee AS "offlineConsultationFee"
            FROM doctor_clinic_details
            WHERE doctor_professional_info_id = $1;
        `;

        const cInfoSelectValues = [pinfoId];

        const cInfoInsertQuery = `
            INSERT INTO doctor_clinic_details (
                doctor_professional_info_id,
                address,
                latitude,
                longitude,
                online_consultation_enabled,
                offline_consultation_enabled,
                online_consultation_fee,
                offline_consultation_fee
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING
                id,
                address AS "clinicAddress",
                latitude,
                longitude,
                online_consultation_enabled AS "onlineConsultationEnabled",
                offline_consultation_enabled AS "offlineConsultationEnabled",
                online_consultation_fee AS "onlineConsultationFee",
                offline_consultation_fee AS "offlineConsultationFee";
        `;

        const cInfoInsertValues = [
            pinfoId,
            clinicData?.clinicAddress,
            clinicData?.latitude ?? null,
            clinicData?.longitude ?? null,
            clinicData?.onlineConsultationEnabled ?? false,
            clinicData?.offlineConsultationEnabled ?? false,
            clinicData?.onlineConsultationFee ?? null,
            clinicData?.offlineConsultationFee ?? null
        ];

        const cInfoUpdateQuery = `
            UPDATE doctor_clinic_details
            SET
                address = COALESCE($1, address),
                latitude = COALESCE($2, latitude),
                longitude = COALESCE($3, longitude),
                online_consultation_enabled = COALESCE($4, online_consultation_enabled),
                offline_consultation_enabled = COALESCE($5, offline_consultation_enabled),
                online_consultation_fee = CASE
                    WHEN $4 = FALSE THEN NULL
                    ELSE COALESCE($6, online_consultation_fee)
                END,
                offline_consultation_fee = CASE
                    WHEN $5 = FALSE THEN NULL
                    ELSE COALESCE($7, offline_consultation_fee)
                END,
                updated_at = NOW()
            WHERE doctor_professional_info_id = $8
            RETURNING
                id,
                address AS "clinicAddress",
                latitude,
                longitude,
                online_consultation_enabled AS "onlineConsultationEnabled",
                offline_consultation_enabled AS "offlineConsultationEnabled",
                online_consultation_fee AS "onlineConsultationFee",
                offline_consultation_fee AS "offlineConsultationFee";
        `;

        const cInfoUpdateValues = [
            clinicData?.clinicAddress ?? null,
            clinicData?.latitude ?? null,
            clinicData?.longitude ?? null,
            clinicData?.onlineConsultationEnabled ?? null,
            clinicData?.offlineConsultationEnabled ?? null,
            clinicData?.onlineConsultationFee ?? null,
            clinicData?.offlineConsultationFee ?? null,
            pinfoId
        ];

        const cRemoveQuery = `
            DELETE FROM doctor_clinic_details
            WHERE doctor_professional_info_id = $1
        `;
        const cRemoveValue = [pinfoId];

        const clinicInfoData = await client.query(cInfoSelectQuery, cInfoSelectValues);
        const row = clinicInfoData.rows[0];

        clinicInfo = row
            ? {
                clinicAddress: row.clinicAddress,
                latitude: row.latitude !== null ? Number(row.latitude) : null,
                longitude: row.longitude !== null ? Number(row.longitude) : null,
                offlineConsultationEnabled: row.offlineConsultationEnabled,
                onlineConsultationEnabled: row.onlineConsultationEnabled,
                offlineConsultationFee: row.offlineConsultationFee !== null
                    ? Number(row.offlineConsultationFee)
                    : null,
                onlineConsultationFee: row.onlineConsultationFee !== null
                    ? Number(row.onlineConsultationFee)
                    : null,
            }
            : null;

        if (professionalData) {
            const data = await client.query(pInfoQuery, pInfoValues);
            professionalInfo = data.rows[0] ?? null;
        }

        if (professionalData?.independentPracticeEnabled === false && clinicInfo) {
            await client.query(cRemoveQuery, cRemoveValue);
            clinicInfo = null;
        }

        if (clinicData) {
            if (clinicInfo) {
                const onlineEnabled =
                    clinicData?.onlineConsultationEnabled ??
                    clinicInfo.onlineConsultationEnabled;

                const offlineEnabled =
                    clinicData?.offlineConsultationEnabled ??
                    clinicInfo.offlineConsultationEnabled;

                if (!onlineEnabled && !offlineEnabled) {
                    throw new APIError(
                        STATUS_CODES.BAD_REQUEST,
                        "At least one consultation mode must be enabled"
                    );
                }
                const data = await client.query(cInfoUpdateQuery, cInfoUpdateValues);
                const row = data.rows[0];

                clinicInfo = row
                    ? {
                        clinicAddress: row.clinicAddress,
                        latitude: row.latitude !== null ? Number(row.latitude) : null,
                        longitude: row.longitude !== null ? Number(row.longitude) : null,
                        offlineConsultationEnabled: row.offlineConsultationEnabled,
                        onlineConsultationEnabled: row.onlineConsultationEnabled,
                        offlineConsultationFee: row.offlineConsultationFee !== null
                            ? Number(row.offlineConsultationFee)
                            : null,
                        onlineConsultationFee: row.onlineConsultationFee !== null
                            ? Number(row.onlineConsultationFee)
                            : null,
                    }
                    : null;
            } else {
                const data = await client.query(
                    cInfoInsertQuery,
                    cInfoInsertValues
                );
                const row = data.rows[0];

                clinicInfo = row
                    ? {
                        clinicAddress: row.clinicAddress,
                        latitude: row.latitude !== null ? Number(row.latitude) : null,
                        longitude: row.longitude !== null ? Number(row.longitude) : null,
                        offlineConsultationEnabled: row.offlineConsultationEnabled,
                        onlineConsultationEnabled: row.onlineConsultationEnabled,
                        offlineConsultationFee: row.offlineConsultationFee !== null
                            ? Number(row.offlineConsultationFee)
                            : null,
                        onlineConsultationFee: row.onlineConsultationFee !== null
                            ? Number(row.onlineConsultationFee)
                            : null,
                    }
                    : null;
            }
        }

        await client.query("COMMIT");
        return {
            professionalInfo,
            clinicInfo
        }
    } catch (error) {
        try {
            await client.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Transaction rollback failed:", rollbackError);
        }

        throw error;
    } finally {
        await client.release();
    }
}