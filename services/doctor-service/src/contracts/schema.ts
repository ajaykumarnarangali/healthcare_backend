import { z } from "zod";

export const doctorProfileBase = z.object({
    licenseNumber: z.string()
        .trim()
        .min(10, "License number must contain at least 10 characters")
        .max(100, "License number cannot exceed 100 characters"),

    experienceYears: z.coerce.number()
        .min(0, "Experience cannot be negative")
        .max(60, "Experience cannot exceed 60 years"),

    specialization: z.string()
        .trim()
        .min(2, "Specialization must contain at least 2 characters")
        .max(100, "Specialization cannot exceed 100 characters"),

    qualification: z.string()
        .trim()
        .min(2, "Qualification must contain at least 2 characters")
        .max(255, "Qualification cannot exceed 255 characters"),

    clinicAddress: z.string()
        .trim()
        .min(5, "Clinic address must contain at least 5 characters")
        .max(500, "Clinic address cannot exceed 500 characters")
        .nullable()
        .optional(),

    bio: z.string()
        .trim()
        .max(1000, "Bio cannot exceed 1000 characters")
        .optional(),

    independentPracticeEnabled: z.boolean(),

    latitude: z.number()
        .min(-90, "Latitude must be between -90 and 90")
        .max(90, "Latitude must be between -90 and 90")
        .nullable()
        .optional(),

    longitude: z.number()
        .min(-180, "Longitude must be between -180 and 180")
        .max(180, "Longitude must be between -180 and 180")
        .nullable()
        .optional(),

    offlineConsultationEnabled: z.boolean().optional(),
    onlineConsultationEnabled: z.boolean().optional(),

    offlineConsultationFee: z.number()
        .min(0, "Offline consultation fee cannot be negative")
        .optional(),

    onlineConsultationFee: z.number()
        .min(0, "Online consultation fee cannot be negative")
        .optional(),
});

export const createDoctorProfile = doctorProfileBase
    .superRefine((data, ctx) => {
        if (data.independentPracticeEnabled && !data.clinicAddress?.trim()) {
            ctx.addIssue({
                code: "custom",
                message: "Clinic address is required for independent practice",
                path: ["clinicAddress"],
            });
        }

        if ((data.latitude == null) !== (data.longitude == null)) {
            ctx.addIssue({
                code: "custom",
                message: "Latitude and longitude must be provided together",
                path: ["latitude"],
            });
        }

        if (data.independentPracticeEnabled) {
            if (!data.offlineConsultationEnabled && !data.onlineConsultationEnabled) {
                ctx.addIssue({
                    code: "custom",
                    message: "At least one consultation mode must be enabled",
                    path: ["offlineConsultationEnabled"],
                });
            }

            if (data.onlineConsultationEnabled && data.onlineConsultationFee == null) {
                ctx.addIssue({
                    code: "custom",
                    message: "Online consultation fee is required",
                    path: ["onlineConsultationFee"],
                });
            }

            if (data.offlineConsultationEnabled && data.offlineConsultationFee == null) {
                ctx.addIssue({
                    code: "custom",
                    message: "Offline consultation fee is required",
                    path: ["offlineConsultationFee"],
                });
            }
        }
    })
    .transform((data) => {
        if (!data.independentPracticeEnabled) {
            const {
                clinicAddress,
                latitude,
                longitude,
                offlineConsultationEnabled,
                onlineConsultationEnabled,
                offlineConsultationFee,
                onlineConsultationFee,
                ...rest
            } = data;

            return rest;
        }

        return data;
    });

export type createDoctorProfileBody =
    z.input<typeof createDoctorProfile>;

export const createDoctorProfileResponse = z.object({
    success: z.boolean(),
    message: z.string()
});

export const getDoctorProfileResponse = z.object({
    success: z.boolean(),
    message: z.string()
});

export const updateDoctorProfile = doctorProfileBase
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field is required for update"
    )
    .superRefine((data, ctx) => {
        if (data.independentPracticeEnabled === true) {
            if (!data.clinicAddress?.trim()) {
                ctx.addIssue({
                    code: "custom",
                    message: "Clinic address is required",
                    path: ["clinicAddress"],
                });
            }

            if (
                data.offlineConsultationEnabled !== true &&
                data.onlineConsultationEnabled !== true
            ) {
                ctx.addIssue({
                    code: "custom",
                    message: "At least one consultation mode must be enabled",
                    path: ["offlineConsultationEnabled"],
                });
            }
        }
        if ((data.latitude == null) !== (data.longitude == null)) {
            ctx.addIssue({
                code: "custom",
                message: "Latitude and longitude must be provided together",
                path: ["latitude"],
            });
        }

        if (data.offlineConsultationEnabled === true &&
            typeof data.offlineConsultationFee !== "number") {
            ctx.addIssue({
                code: "custom",
                message: "Offline consultation fee is required",
                path: ["offlineConsultationFee"],
            });
        }

        if (data.onlineConsultationEnabled === true &&
            typeof data.onlineConsultationFee !== "number") {
            ctx.addIssue({
                code: "custom",
                message: "Online consultation fee is required",
                path: ["onlineConsultationFee"],
            });
        }

        if (
            data.offlineConsultationEnabled === false &&
            data.onlineConsultationEnabled === false
        ) {
            ctx.addIssue({
                code: "custom",
                message: "At least one consultation mode must be enabled",
                path: ["onlineConsultationEnabled"],
            });
        }
    })

export type udpateDoctorProfileBody =
    z.input<typeof updateDoctorProfile>;

export const updateDoctorProfileResponse = z.object({
    success: z.boolean(),
    message: z.string()
});