import dotenv from "dotenv";
import { Client } from "pg";

dotenv.config({
    path: "../scripts.env"
});

export const departmentData = [
    {
        name: "Cardiology",
        description: "Provides diagnosis, treatment, and prevention of heart and cardiovascular diseases."
    },
    {
        name: "Dermatology",
        description: "Provides diagnosis and treatment of skin, hair, and nail conditions."
    },
    {
        name: "Orthopedics",
        description: "Provides treatment for bone, joint, muscle, and musculoskeletal disorders."
    },
    {
        name: "Pediatrics",
        description: "Provides medical care for infants, children, and adolescents."
    },
    {
        name: "Neurology",
        description: "Diagnoses and treats disorders affecting the brain, spinal cord, and nervous system."
    },
    {
        name: "Gynecology",
        description: "Provides healthcare services related to women's reproductive health and gynecological conditions."
    },
    {
        name: "General Medicine",
        description: "Provides diagnosis, treatment, and management of common illnesses and general medical conditions."
    },
    {
        name: "Psychiatry",
        description: "Provides diagnosis and treatment of mental health conditions and emotional disorders."
    },
    {
        name: "ENT",
        description: "Provides diagnosis and treatment of ear, nose, throat, and related head and neck conditions."
    },
    {
        name: "Ophthalmology",
        description: "Provides medical and surgical care for eye diseases and vision-related conditions."
    },
    {
        name: "Urology",
        description: "Provides diagnosis and treatment of urinary tract and male reproductive system disorders."
    },
    {
        name: "Endocrinology",
        description: "Diagnoses and treats hormonal disorders, diabetes, and diseases of the endocrine system."
    },
    {
        name: "Pulmonology",
        description: "Provides diagnosis and treatment of lung diseases and respiratory system disorders."
    },
    {
        name: "Radiology",
        description: "Provides diagnostic imaging services using X-rays, CT scans, MRI, ultrasound, and other imaging techniques."
    },
    {
        name: "Gastroenterology",
        description: "Diagnoses and treats diseases affecting the digestive system, including the stomach, intestines, liver, and pancreas."
    },
    {
        name: "Oncology",
        description: "Provides diagnosis, treatment, and management of cancer and related conditions."
    },
    {
        name: "Nephrology",
        description: "Provides diagnosis and treatment of kidney diseases and disorders affecting kidney function."
    },
    {
        name: "Dentistry",
        description: "Provides preventive and restorative care for teeth, gums, and overall oral health."
    },
    {
        name: "General Surgery",
        description: "Provides surgical treatment for a wide range of conditions affecting different parts of the body."
    },
    {
        name: "Rheumatology",
        description: "Diagnoses and treats arthritis, autoimmune diseases, and inflammatory conditions affecting joints and connective tissues."
    },
    {
        name: "Anesthesiology",
        description: "Provides anesthesia, pain management, and patient monitoring during surgical and medical procedures."
    },
    {
        name: "Nutrition",
        description: "Provides nutritional assessment, dietary guidance, and support for managing health through proper nutrition."
    },
    {
        name: "Emergency Medicine",
        description: "Provides immediate medical care for urgent illnesses, injuries, and life-threatening conditions."
    },
    {
        name: "Pathology",
        description: "Provides laboratory analysis and disease diagnosis through examination of blood, tissues, and other clinical samples."
    }
];

type Department = {
    name: string;
    description: string;
};

async function getHospitalIds(client: Client): Promise<string[]> {
    try {
        console.log("Fetching hospital IDs...");

        const query = `
            SELECT id
            FROM hospitals
        `;

        const result = await client.query(query);

        console.log("Hospital IDs fetched successfully");
        console.log(result.rows.map((row) => row.id));

        return result.rows.map((row) => row.id);

    } catch (error) {
        console.log("Error fetching hospital IDs:", error);
        throw error;
    }
}

function getRandomNumber(a: number, b: number): number {
    return Math.floor(Math.random() * (b - a + 1)) + a;
}

function pickRandomNDataFromArray<T>(data: T[], n: number): T[] {
    const shuffled = [...data];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
    }

    return shuffled.slice(0, n);
}

async function addHospitalDept() {
    const client = new Client({
        connectionString: process.env.DATABASE_HOSPITAL_URL_SCRIPT,
    });
    try {
        await client.connect();
        console.log("addHospitalDept database connection successfully");

        const hospitalIds = await getHospitalIds(client);
        if (!hospitalIds || hospitalIds.length == 0) {
            console.log("can't add hospital departmetns now");
            return;
        }

        for (const hospitalId of hospitalIds) {
            const currentHospDeptsCount = getRandomNumber(5, 8);
            const departments = pickRandomNDataFromArray<Department>(
                departmentData,
                currentHospDeptsCount
            );

            const values: (string)[] = [];

            const placeholders = departments.map((dept, index) => {
                const base = index * 3;

                values.push(dept.name, dept.description, hospitalId);

                return `($${base + 1}, $${base + 2}, $${base + 3})`;
            });

            const query = `
                INSERT INTO hospital_departments (name, description, hospital_id)
                VALUES ${placeholders.join(", ")}
                ON CONFLICT (hospital_id, LOWER(name)) DO NOTHING
            `;

            await client.query(query, values);
            console.log("department data for ", hospitalId, "added successfully");
        }

        console.log("All department data added successfully");
    } catch (error) {
        console.log(error);
    } finally {
        await client.end();
    }
}

addHospitalDept();