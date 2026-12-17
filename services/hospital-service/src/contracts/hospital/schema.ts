import zod from "zod";

export const createHospitalSchema = zod.object({
    // Hospital Information
    name: zod
        .string({ required_error: "Hospital name is required" })
        .trim()
        .min(2, "Hospital name must contain at least 2 characters")
        .max(255, "Hospital name cannot exceed 255 characters"),

    email: zod
        .string({ required_error: "Hospital email is required" })
        .trim()
        .email("Please provide a valid email address")
        .max(255, "Email cannot exceed 255 characters")
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"),

    phone: zod
        .string({ required_error: "Hospital phone number is required" })
        .trim()
        .min(7, "Phone number must contain at least 7 characters")
        .max(20, "Phone number cannot exceed 20 characters")
        .regex(/^\+?[0-9\s()-]+$/, "Please provide a valid phone number"),

    website: zod
        .string()
        .trim()
        .max(255, "Website URL cannot exceed 255 characters")
        .regex(
            /^https?:\/\/(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s]*)?$/,
            "Please provide a valid website URL"
        )
        .optional(),

    description: zod
        .string()
        .trim()
        .max(5000, "Description cannot exceed 5000 characters")
        .optional(),

    // Hospital Address
    streetAddress: zod
        .string({ required_error: "Street address is required" })
        .trim()
        .min(3, "Street address must contain at least 3 characters")
        .max(255, "Street address cannot exceed 255 characters"),

    city: zod
        .string({ required_error: "City is required" })
        .trim()
        .min(2, "City must contain at least 2 characters")
        .max(100, "City cannot exceed 100 characters"),

    state: zod
        .string({ required_error: "State is required" })
        .trim()
        .min(2, "State must contain at least 2 characters")
        .max(100, "State cannot exceed 100 characters"),

    country: zod
        .string({ required_error: "Country is required" })
        .trim()
        .min(2, "Country must contain at least 2 characters")
        .max(100, "Country cannot exceed 100 characters"),

    postalCode: zod
        .string()
        .trim()
        .max(20, "Postal code cannot exceed 20 characters")
        .optional(),

    // Hospital Location
    latitude: zod
        .coerce
        .number({
            invalid_type_error: "Latitude must be a number",
        })
        .min(-90, "Latitude must be between -90 and 90")
        .max(90, "Latitude must be between -90 and 90")
        .optional(),

    longitude: zod
        .coerce
        .number({
            invalid_type_error: "Longitude must be a number",
        })
        .min(-180, "Longitude must be between -180 and 180")
        .max(180, "Longitude must be between -180 and 180")
        .optional(),

}).strict();

export type HospitalCreationBody = zod.infer<typeof createHospitalSchema>;

export const createHospitalResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
});

export const updateHospitalSchema = createHospitalSchema.partial();
export const updateHospitalPathParam = zod.object({
    hospitalId: zod.string().uuid()
});
export type UpdateHospitalPathParam = zod.infer<typeof updateHospitalPathParam>;
export type HospitalUpdaionBody = zod.infer<typeof updateHospitalSchema>;
export const updateHospitalResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
});

export const getHospitalPathParam = zod.object({
    hospitalId: zod.string().uuid()
})
export type GetHospitalPathParam = zod.infer<typeof getHospitalPathParam>;
const hospitalDetailsSchema = zod.object({
    name: zod.string(),
    email: zod.string(),
    phone: zod.string(),
    website: zod.string().nullable(),
    description: zod.string().nullable(),
    hospitalImage: zod.string().nullable(),
    status: zod.enum(["ACTIVE", "INACTIVE"]),
    streetAddress: zod.string(),
    city: zod.string(),
    state: zod.string(),
    country: zod.string(),
    postalCode: zod.string().nullable(),
    latitude: zod.number().nullable(),
    longitude: zod.number().nullable()
});
export const getHospitalResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
    data: zod.object({
        hospitalDetails: hospitalDetailsSchema
    })
});

export const getHospitalsQuerySchema = zod.object({
    page: zod.string().default("1"),
    limit: zod.string().default("10"),
    search: zod.string().trim().optional(),
    status: zod.enum(["ALL", "ACTIVE", "INACTIVE"]).default("ALL"),
    sortBy: zod.enum(["name", "city", "created_at"]).default("created_at"),
    sortOrder: zod.enum(["ASC", "DESC"]).default("DESC"),
});
export type GetHospitalsPathParam = zod.infer<typeof getHospitalsQuerySchema>;
export const getHospitalsResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
    data: zod.array(zod.any()),
});


export const getHospitalsSummaryQuerySchema = zod.object({
    page: zod.string().default("1"),
    limit: zod.string().default("10"),
    search: zod.string().trim().optional()
});
export type GetHospitalsSummaryPathParam = zod.infer<typeof getHospitalsSummaryQuerySchema>;
export const getHospitalsSummaryResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
    data: zod.array(zod.any()),
});

import { z } from 'zod';

export const assignDoctorSchema = z.object({
    doctorId: z.string({
        required_error: 'Doctor ID is required',
        invalid_type_error: 'Doctor ID must be a string'
    }).uuid('Invalid doctor ID format'),

    departmentId: z.string({
        required_error: 'Department ID is required',
        invalid_type_error: 'Department ID must be a string'
    }).uuid('Invalid department ID format'),

    designation: z.string()
        .trim()
        .max(100, 'Designation cannot exceed 100 characters')
        .optional(),

    status: z.enum(['ACTIVE', 'INACTIVE'], {
        required_error: 'Assignment status is required',
        invalid_type_error: 'Invalid assignment status'
    }).default('ACTIVE'),

    joinedAt: z.coerce.date({
        invalid_type_error: 'Invalid joining date'
    }).optional()
});
export type AssignDoctor = zod.infer<typeof assignDoctorSchema>;

export const assignDoctorResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
});


export const removeDoctorAssignmentSchema = z.object({
    assignmentId: z.string({
        required_error: 'Assignment ID is required',
        invalid_type_error: 'Assignment ID must be a string'
    }).uuid('Invalid assignment ID format')
});
export type RemoveDoctorAssignmentPathParam = zod.infer<typeof removeDoctorAssignmentSchema>;

export const removeDoctorAssignmentResponse = z.object({
    message: z.string()
});