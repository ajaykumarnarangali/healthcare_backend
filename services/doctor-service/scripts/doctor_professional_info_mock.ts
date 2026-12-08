import dotenv from "dotenv";
import { Client } from "pg";

dotenv.config({
    path: "../scripts.env"
});



export const doctorLicenses = [
    { licenseNumber: "KL-MCI-2024-10001", email: "arjun.nair@example.com" },
    { licenseNumber: "KL-MCI-2024-10002", email: "ananya.menon@example.com" },
    { licenseNumber: "KL-MCI-2024-10003", email: "rahul.krishnan@example.com" },
    { licenseNumber: "KL-MCI-2024-10004", email: "meera.pillai@example.com" },
    { licenseNumber: "KL-MCI-2024-10005", email: "vishnu.kumar@example.com" },
    { licenseNumber: "KL-MCI-2024-10006", email: "lakshmi.ravi@example.com" },
    { licenseNumber: "KL-MCI-2024-10007", email: "sanjay.varma@example.com" },
    { licenseNumber: "KL-MCI-2024-10008", email: "divya.krish@example.com" },
    { licenseNumber: "KL-MCI-2024-10009", email: "nithin.joseph@example.com" },
    { licenseNumber: "KL-MCI-2024-10010", email: "fathima.ali@example.com" },
    { licenseNumber: "KL-MCI-2024-10011", email: "abin.thomas@example.com" },
    { licenseNumber: "KL-MCI-2024-10012", email: "sreelakshmi.nair@example.com" },
    { licenseNumber: "KL-MCI-2024-10013", email: "mohammed.shan@example.com" },
    { licenseNumber: "KL-MCI-2024-10014", email: "neha.menon@example.com" },
    { licenseNumber: "KL-MCI-2024-10015", email: "akhil.suresh@example.com" },
    { licenseNumber: "KL-MCI-2024-10016", email: "parvathy.krishnan@example.com" },
    { licenseNumber: "KL-MCI-2024-10017", email: "rohit.pillai@example.com" },
    { licenseNumber: "KL-MCI-2024-10018", email: "sneha.ravi@example.com" },
    { licenseNumber: "KL-MCI-2024-10019", email: "amal.varghese@example.com" },
    { licenseNumber: "KL-MCI-2024-10020", email: "keerthi.krish@example.com" },
    { licenseNumber: "KL-MCI-2024-10021", email: "roshan.nair@example.com" },
    { licenseNumber: "KL-MCI-2024-10022", email: "arya.menon@example.com" },
    { licenseNumber: "KL-MCI-2024-10023", email: "gokul.krishnan@example.com" },
    { licenseNumber: "KL-MCI-2024-10024", email: "athira.pillai@example.com" },
    { licenseNumber: "KL-MCI-2024-10025", email: "vivek.kumar@example.com" },
    { licenseNumber: "KL-MCI-2024-10026", email: "sandra.joseph@example.com" },
    { licenseNumber: "KL-MCI-2024-10027", email: "naveen.thomas@example.com" },
    { licenseNumber: "KL-MCI-2024-10028", email: "amalya.ali@example.com" },
    { licenseNumber: "KL-MCI-2024-10029", email: "sachin.varma@example.com" },
    { licenseNumber: "KL-MCI-2024-10030", email: "roshan.rahman@example.com" },
];

export const doctorProfessionalInfo = [
    {
        email: "arjun.nair@example.com",
        licenseNumber: "KL-MCI-2024-10001",
        licenseVerified: true,
        specialization: "Cardiology",
        qualification: "MBBS, MD Cardiology",
        experienceYears: 12,
        bio: "Experienced cardiologist specializing in heart disease prevention and treatment.",
        independentPracticeEnabled: true,
    },
    {
        email: "ananya.menon@example.com",
        licenseNumber: "KL-MCI-2024-10002",
        licenseVerified: true,
        specialization: "Dermatology",
        qualification: "MBBS, MD Dermatology",
        experienceYears: 8,
        bio: "Dermatologist focused on skin health and cosmetic treatments.",
        independentPracticeEnabled: false,
    },
    {
        email: "rahul.krishnan@example.com",
        licenseNumber: "KL-MCI-2024-10003",
        licenseVerified: true,
        specialization: "Orthopedics",
        qualification: "MBBS, MS Orthopedics",
        experienceYears: 15,
        bio: "Orthopedic specialist experienced in joint and bone disorders.",
        independentPracticeEnabled: true,
    },
    {
        email: "meera.pillai@example.com",
        licenseNumber: "KL-MCI-2024-10004",
        licenseVerified: true,
        specialization: "Pediatrics",
        qualification: "MBBS, MD Pediatrics",
        experienceYears: 6,
        bio: "Pediatrician providing comprehensive healthcare for children.",
        independentPracticeEnabled: false,
    },
    {
        email: "vishnu.kumar@example.com",
        licenseNumber: "KL-MCI-2024-10005",
        licenseVerified: true,
        specialization: "Neurology",
        qualification: "MBBS, DM Neurology",
        experienceYears: 10,
        bio: "Neurologist specializing in neurological disorders and treatment.",
        independentPracticeEnabled: true,
    },
    {
        email: "lakshmi.ravi@example.com",
        licenseNumber: "KL-MCI-2024-10006",
        licenseVerified: true,
        specialization: "Gynecology",
        qualification: "MBBS, MS Obstetrics and Gynecology",
        experienceYears: 9,
        bio: "Gynecologist providing women's health and maternity care.",
        independentPracticeEnabled: false,
    },
    {
        email: "sanjay.varma@example.com",
        licenseNumber: "KL-MCI-2024-10007",
        licenseVerified: true,
        specialization: "General Medicine",
        qualification: "MBBS, MD General Medicine",
        experienceYears: 14,
        bio: "General physician experienced in diagnosing and managing common medical conditions.",
        independentPracticeEnabled: true,
    },
    {
        email: "divya.krish@example.com",
        licenseNumber: "KL-MCI-2024-10008",
        licenseVerified: true,
        specialization: "Psychiatry",
        qualification: "MBBS, MD Psychiatry",
        experienceYears: 7,
        bio: "Psychiatrist focused on mental health assessment and treatment.",
        independentPracticeEnabled: false,
    },
    {
        email: "nithin.joseph@example.com",
        licenseNumber: "KL-MCI-2024-10009",
        licenseVerified: true,
        specialization: "ENT",
        qualification: "MBBS, MS ENT",
        experienceYears: 11,
        bio: "ENT specialist treating ear, nose, and throat conditions.",
        independentPracticeEnabled: true,
    },
    {
        email: "fathima.ali@example.com",
        licenseNumber: "KL-MCI-2024-10010",
        licenseVerified: true,
        specialization: "Ophthalmology",
        qualification: "MBBS, MS Ophthalmology",
        experienceYears: 8,
        bio: "Ophthalmologist specializing in eye care and vision treatment.",
        independentPracticeEnabled: true,
    },
    {
        email: "abin.thomas@example.com",
        licenseNumber: "KL-MCI-2024-10011",
        licenseVerified: true,
        specialization: "Urology",
        qualification: "MBBS, MS General Surgery, MCh Urology",
        experienceYears: 13,
        bio: "Urologist experienced in urinary tract and kidney-related conditions.",
        independentPracticeEnabled: false,
    },
    {
        email: "sreelakshmi.nair@example.com",
        licenseNumber: "KL-MCI-2024-10012",
        licenseVerified: true,
        specialization: "Endocrinology",
        qualification: "MBBS, MD Medicine, DM Endocrinology",
        experienceYears: 9,
        bio: "Endocrinologist specializing in diabetes and hormonal disorders.",
        independentPracticeEnabled: true,
    },
    {
        email: "mohammed.shan@example.com",
        licenseNumber: "KL-MCI-2024-10013",
        licenseVerified: true,
        specialization: "Pulmonology",
        qualification: "MBBS, MD Pulmonary Medicine",
        experienceYears: 10,
        bio: "Pulmonologist focused on respiratory diseases and lung health.",
        independentPracticeEnabled: false,
    },
    {
        email: "neha.menon@example.com",
        licenseNumber: "KL-MCI-2024-10014",
        licenseVerified: true,
        specialization: "Radiology",
        qualification: "MBBS, MD Radiology",
        experienceYears: 6,
        bio: "Radiologist experienced in diagnostic imaging and reporting.",
        independentPracticeEnabled: false,
    },
    {
        email: "akhil.suresh@example.com",
        licenseNumber: "KL-MCI-2024-10015",
        licenseVerified: true,
        specialization: "Gastroenterology",
        qualification: "MBBS, MD Medicine, DM Gastroenterology",
        experienceYears: 12,
        bio: "Gastroenterologist specializing in digestive system disorders.",
        independentPracticeEnabled: true,
    },
    {
        email: "parvathy.krishnan@example.com",
        licenseNumber: "KL-MCI-2024-10016",
        licenseVerified: true,
        specialization: "Oncology",
        qualification: "MBBS, MD Oncology",
        experienceYears: 8,
        bio: "Oncologist providing cancer diagnosis and treatment planning.",
        independentPracticeEnabled: false,
    },
    {
        email: "rohit.pillai@example.com",
        licenseNumber: "KL-MCI-2024-10017",
        licenseVerified: true,
        specialization: "Nephrology",
        qualification: "MBBS, MD Medicine, DM Nephrology",
        experienceYears: 11,
        bio: "Nephrologist specializing in kidney diseases and renal care.",
        independentPracticeEnabled: true,
    },
    {
        email: "sneha.ravi@example.com",
        licenseNumber: "KL-MCI-2024-10018",
        licenseVerified: true,
        specialization: "Dentistry",
        qualification: "BDS, MDS",
        experienceYears: 5,
        bio: "Dental specialist focused on preventive and restorative dental care.",
        independentPracticeEnabled: false,
    },
    {
        email: "amal.varghese@example.com",
        licenseNumber: "KL-MCI-2024-10019",
        licenseVerified: true,
        specialization: "General Surgery",
        qualification: "MBBS, MS General Surgery",
        experienceYears: 13,
        bio: "General surgeon experienced in surgical procedures and patient care.",
        independentPracticeEnabled: true,
    },
    {
        email: "keerthi.krish@example.com",
        licenseNumber: "KL-MCI-2024-10020",
        licenseVerified: true,
        specialization: "Rheumatology",
        qualification: "MBBS, MD Medicine, DM Rheumatology",
        experienceYears: 7,
        bio: "Rheumatologist specializing in autoimmune and joint disorders.",
        independentPracticeEnabled: true,
    },
    {
        email: "roshan.nair@example.com",
        licenseNumber: "KL-MCI-2024-10021",
        licenseVerified: true,
        specialization: "Anesthesiology",
        qualification: "MBBS, MD Anesthesiology",
        experienceYears: 10,
        bio: "Anesthesiologist experienced in perioperative and critical care.",
        independentPracticeEnabled: false,
    },
    {
        email: "arya.menon@example.com",
        licenseNumber: "KL-MCI-2024-10022",
        licenseVerified: true,
        specialization: "Nutrition",
        qualification: "MBBS, MD Clinical Nutrition",
        experienceYears: 6,
        bio: "Specialist focused on nutrition, metabolic health, and lifestyle management.",
        independentPracticeEnabled: true,
    },
    {
        email: "gokul.krishnan@example.com",
        licenseNumber: "KL-MCI-2024-10023",
        licenseVerified: true,
        specialization: "Emergency Medicine",
        qualification: "MBBS, MD Emergency Medicine",
        experienceYears: 9,
        bio: "Emergency medicine specialist experienced in acute patient care.",
        independentPracticeEnabled: false,
    },
    {
        email: "athira.pillai@example.com",
        licenseNumber: "KL-MCI-2024-10024",
        licenseVerified: true,
        specialization: "Pathology",
        qualification: "MBBS, MD Pathology",
        experienceYears: 8,
        bio: "Pathologist specializing in laboratory diagnosis and disease analysis.",
        independentPracticeEnabled: false,
    },
    {
        email: "vivek.kumar@example.com",
        licenseNumber: "KL-MCI-2024-10025",
        licenseVerified: true,
        specialization: "Cardiology",
        qualification: "MBBS, MD Cardiology",
        experienceYears: 16,
        bio: "Cardiologist experienced in cardiac diagnostics and treatment.",
        independentPracticeEnabled: true,
    },
    {
        email: "sandra.joseph@example.com",
        licenseNumber: "KL-MCI-2024-10026",
        licenseVerified: true,
        specialization: "Pediatrics",
        qualification: "MBBS, MD Pediatrics",
        experienceYears: 7,
        bio: "Pediatrician focused on child development and preventive healthcare.",
        independentPracticeEnabled: false,
    },
    {
        email: "naveen.thomas@example.com",
        licenseNumber: "KL-MCI-2024-10027",
        licenseVerified: true,
        specialization: "Dermatology",
        qualification: "MBBS, MD Dermatology",
        experienceYears: 10,
        bio: "Dermatologist specializing in clinical skin conditions and treatment.",
        independentPracticeEnabled: true,
    },
    {
        email: "amalya.ali@example.com",
        licenseNumber: "KL-MCI-2024-10028",
        licenseVerified: true,
        specialization: "Psychiatry",
        qualification: "MBBS, MD Psychiatry",
        experienceYears: 5,
        bio: "Psychiatrist focused on mental wellness and patient-centered care.",
        independentPracticeEnabled: false,
    },
    {
        email: "sachin.varma@example.com",
        licenseNumber: "KL-MCI-2024-10029",
        licenseVerified: true,
        specialization: "Orthopedics",
        qualification: "MBBS, MS Orthopedics",
        experienceYears: 12,
        bio: "Orthopedic specialist focused on musculoskeletal conditions and rehabilitation.",
        independentPracticeEnabled: true,
    },
    {
        email: "roshan.rahman@example.com",
        licenseNumber: "KL-MCI-2024-10030",
        licenseVerified: true,
        specialization: "General Medicine",
        qualification: "MBBS, MD General Medicine",
        experienceYears: 6,
        bio: "General physician providing comprehensive primary healthcare.",
        independentPracticeEnabled: false,
    },
];

export const doctorClinicDetails = [
    {
        email: "arjun.nair@example.com",
        address: "Mavoor Road, Kozhikode, Kerala",
        latitude: 11.2588,
        longitude: 75.7804,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 800,
        onlineConsultationFee: 600,
    },
    {
        email: "rahul.krishnan@example.com",
        address: "MG Road, Kochi, Kerala",
        latitude: 9.9816,
        longitude: 76.2999,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: false,
        offlineConsultationFee: 1000,
        onlineConsultationFee: null,
    },
    {
        email: "vishnu.kumar@example.com",
        address: "Kannur Road, Kozhikode, Kerala",
        latitude: 11.2580,
        longitude: 75.7850,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 900,
        onlineConsultationFee: 700,
    },
    {
        email: "sanjay.varma@example.com",
        address: "Thrissur Round, Thrissur, Kerala",
        latitude: 10.5276,
        longitude: 76.2144,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: false,
        offlineConsultationFee: 600,
        onlineConsultationFee: null,
    },
    {
        email: "nithin.joseph@example.com",
        address: "Kaloor, Kochi, Kerala",
        latitude: 9.9975,
        longitude: 76.2996,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 700,
        onlineConsultationFee: 500,
    },
    {
        email: "fathima.ali@example.com",
        address: "Medical College Road, Kozhikode, Kerala",
        latitude: 11.2720,
        longitude: 75.8400,
        offlineConsultationEnabled: false,
        onlineConsultationEnabled: true,
        offlineConsultationFee: null,
        onlineConsultationFee: 550,
    },
    {
        email: "sreelakshmi.nair@example.com",
        address: "Palarivattom, Kochi, Kerala",
        latitude: 10.0065,
        longitude: 76.3070,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 850,
        onlineConsultationFee: 650,
    },
    {
        email: "akhil.suresh@example.com",
        address: "West Fort, Thrissur, Kerala",
        latitude: 10.5160,
        longitude: 76.2070,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: false,
        offlineConsultationFee: 950,
        onlineConsultationFee: null,
    },
    {
        email: "rohit.pillai@example.com",
        address: "Thalassery Road, Kannur, Kerala",
        latitude: 11.8745,
        longitude: 75.3704,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 900,
        onlineConsultationFee: 700,
    },
    {
        email: "amal.varghese@example.com",
        address: "Vyttila, Kochi, Kerala",
        latitude: 9.9674,
        longitude: 76.3188,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: false,
        offlineConsultationFee: 800,
        onlineConsultationFee: null,
    },
    {
        email: "keerthi.krish@example.com",
        address: "SM Street, Kozhikode, Kerala",
        latitude: 11.2588,
        longitude: 75.7804,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 700,
        onlineConsultationFee: 500,
    },
    {
        email: "arya.menon@example.com",
        address: "Kakkanad, Kochi, Kerala",
        latitude: 10.0159,
        longitude: 76.3419,
        offlineConsultationEnabled: false,
        onlineConsultationEnabled: true,
        offlineConsultationFee: null,
        onlineConsultationFee: 500,
    },
    {
        email: "vivek.kumar@example.com",
        address: "Puthiyara, Kozhikode, Kerala",
        latitude: 11.2540,
        longitude: 75.7900,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 1100,
        onlineConsultationFee: 800,
    },
    {
        email: "naveen.thomas@example.com",
        address: "Punkunnam, Thrissur, Kerala",
        latitude: 10.5360,
        longitude: 76.2090,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: false,
        offlineConsultationFee: 750,
        onlineConsultationFee: null,
    },
    {
        email: "sachin.varma@example.com",
        address: "Civil Station Road, Kozhikode, Kerala",
        latitude: 11.2570,
        longitude: 75.7950,
        offlineConsultationEnabled: true,
        onlineConsultationEnabled: true,
        offlineConsultationFee: 900,
        onlineConsultationFee: 700,
    },
];

async function fetchLicencedDoctors() {

    const client = new Client({
        connectionString: process.env.DATABASE_AUTH_URL_SCRIPT,
    });
    try {
        await client.connect();
        console.log("auth db connected sucessfully");

        const emails = doctorLicenses.map((doctor) => doctor.email);

        const query = `
            SELECT id, email
            FROM users
            WHERE email = ANY($1)
            AND role = 'DOCTOR'
        `;

        const result = await client.query(query, [
            emails
        ]);

        const users = result.rows;
        const doctorLicenseData = doctorLicenses.flatMap((license) => {
            const user = users.find(
                (user) => user.email === license.email
            );

            if (!user) return [];

            return [{
                userId: user.id,
                email: user.email,
                licenseNumber: license.licenseNumber,
            }];
        });

        console.log(
            `Doctor user information fetched successfully: ${users.length} records found.`
        );
        return doctorLicenseData
    } catch (error) {
        throw error;
    } finally {
        await client.end();
    }
}

async function addDoctorProfessionalInfo() {
    const client = new Client({
        connectionString: process.env.DATABASE_DOCTOR_URL_SCRIPT,
    });
    try {
        await client.connect();
        console.log("doctor db connected sucessfully");

        const doctorData = await fetchLicencedDoctors();
        const professionalInfoData = doctorProfessionalInfo.flatMap((doctor) => {
            const dData = doctorData.find(
                (item) => item.email === doctor.email
            );

            if (!dData) return [];

            return [{
                user_id: dData.userId,
                license_number: dData.licenseNumber,
                license_verified: doctor.licenseVerified,
                specialization: doctor.specialization,
                qualification: doctor.qualification,
                experience_years: doctor.experienceYears,
                bio: doctor.bio,
                independent_practice_enabled: doctor.independentPracticeEnabled,
            }];
        });

        const query = `
            INSERT INTO doctor_professional_info (
                user_id,
                license_number,
                license_verified,
                specialization,
                qualification,
                experience_years,
                bio,
                independent_practice_enabled
            )
            VALUES ${professionalInfoData.map((_, i) => {
            const offset = i * 8;
            return `(
                    $${offset + 1},
                    $${offset + 2},
                    $${offset + 3},
                    $${offset + 4},
                    $${offset + 5},
                    $${offset + 6},
                    $${offset + 7},
                    $${offset + 8}
                )`;
        }).join(",")}
            RETURNING id, user_id
        `;

        const values = professionalInfoData.flatMap((doctor) => [
            doctor.user_id,
            doctor.license_number,
            doctor.license_verified,
            doctor.specialization,
            doctor.qualification,
            doctor.experience_years,
            doctor.bio,
            doctor.independent_practice_enabled,
        ]);

        const result = await client.query(query, values);

        const insertedDoctors = result.rows;

        const doctorProfessionalInfoData = insertedDoctors.flatMap((doctor) => {
            const user = doctorData.find(
                (item) => item.userId === doctor.user_id
            );

            if (!user) return [];

            return [{
                doctor_professional_info_id: doctor.id,
                email: user.email,
            }];
        });

        console.log(
            `Doctor professional information added successfully: ${insertedDoctors.length} records inserted.`
        );
        return doctorProfessionalInfoData;
    } catch (error) {
        throw error;
    } finally {
        await client.end();
    }
}

async function addDoctorClinicalInfo() {
    const client = new Client({
        connectionString: process.env.DATABASE_DOCTOR_URL_SCRIPT,
    });
    try {
        await client.connect();
        console.log("doctor db connected sucessfully");

        const professionalInfoData = await addDoctorProfessionalInfo();

        const clinicData = doctorClinicDetails.flatMap((clinic) => {
            const doctor = professionalInfoData.find(
                (item) => item.email === clinic.email
            );

            if (!doctor) return [];

            return [{
                doctor_professional_info_id: doctor.doctor_professional_info_id,
                address: clinic.address,
                latitude: clinic.latitude,
                longitude: clinic.longitude,
                offline_consultation_enabled: clinic.offlineConsultationEnabled,
                online_consultation_enabled: clinic.onlineConsultationEnabled,
                offline_consultation_fee: clinic.offlineConsultationFee,
                online_consultation_fee: clinic.onlineConsultationFee,
            }];
        });

        const query = `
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
            VALUES ${clinicData.map((_, i) => {
            const offset = i * 8;

            return `(
                    $${offset + 1},
                    $${offset + 2},
                    $${offset + 3},
                    $${offset + 4},
                    $${offset + 5},
                    $${offset + 6},
                    $${offset + 7},
                    $${offset + 8}
                )`;
        }).join(",")}
            RETURNING id, doctor_professional_info_id
        `;

        const values = clinicData.flatMap((clinic) => [
            clinic.doctor_professional_info_id,
            clinic.address,
            clinic.latitude,
            clinic.longitude,
            clinic.offline_consultation_enabled,
            clinic.online_consultation_enabled,
            clinic.offline_consultation_fee,
            clinic.online_consultation_fee,
        ]);

        const result = await client.query(query, values);

        console.log("Inserted clinic records:", result.rows.length);
    } catch (error) {
        throw error;
    } finally {
        await client.end();
    }
}

addDoctorClinicalInfo()