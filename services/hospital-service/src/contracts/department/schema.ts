import zod from "zod";

export const createDeptSchema = zod.object({
    name: zod
        .string()
        .trim()
        .min(1, "Department name is required")
        .max(100, "Department name cannot exceed 100 characters"),

    description: zod
        .string()
        .trim()
        .transform(value => value === "" ? undefined : value)
        .pipe(
            zod.string()
                .min(10, "Description must be at least 10 characters")
                .optional()
        )
        .optional(),

    status: zod
        .enum(["ACTIVE", "INACTIVE"], {
            errorMap: () => ({
                message: "Status must be either ACTIVE or INACTIVE",
            }),
        })
        .default("ACTIVE"),
});

export type DeptCreationBody = zod.infer<typeof createDeptSchema>;

export const createDeptResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
});