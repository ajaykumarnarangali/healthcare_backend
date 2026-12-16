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
}).strict();

export type DeptCreationBody = zod.infer<typeof createDeptSchema>;

export const createDeptResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
});

export const updateDeptSchema = createDeptSchema
    .partial()
    .strict()
    .refine(
        data => Object.keys(data).length > 0,
        "At least one field must be provided"
    );
export const departmentIdSchema = zod.object({
    departmentId: zod
        .string()
        .uuid("Invalid department ID"),
}).strict();

export type DeptUpdationPathParam = zod.infer<typeof departmentIdSchema>;
export type DeptUpdationBody = zod.infer<typeof updateDeptSchema>;

export const updateDeptResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
});

export const getDeptResponse = zod.object({
    success: zod.boolean(),
    message: zod.string(),
});

export const getDepartmentDirectoryQuerySchema = zod.object({
    page: zod.string().default("1"),
    limit: zod.string().default("10"),
    search: zod.string().trim().optional()
});
export type GetDepartmentDirectoryQuery =
    zod.infer<typeof getDepartmentDirectoryQuerySchema>;

export const getDepartmentDirectoryResponse = zod.object({
    success: zod.boolean(),
    message: zod.string()
});