import type { Request as ExpressRequest } from "express";
import type {
    DeptCreationBody,
    DeptUpdationBody,
    DeptUpdationPathParam,
    GetDepartmentDirectoryQuery
} from "./schema.js";

type AuthenticatedUser = {
    userId: string;
    role: string;
};

type AppRequest<
    TQuery = undefined,
    TBody = undefined,
    TParams = undefined,
    TFile = undefined
> = {
    query: Readonly<TQuery>;
    body: Readonly<TBody>;
    params: Readonly<TParams>;
    user?: Readonly<AuthenticatedUser>;
    file?: TFile;
    raw: Readonly<ExpressRequest>;
};

export type DeptCreationReq = AppRequest<
    undefined,
    DeptCreationBody,
    undefined,
    Express.Multer.File
>;

export type DeptUpdationReq = AppRequest<
    undefined,
    DeptUpdationBody,
    DeptUpdationPathParam,
    Express.Multer.File
>

export type GetDepartmentDirectoryReq = AppRequest<
    GetDepartmentDirectoryQuery,
    undefined,
    undefined,
    undefined
>;

export type EmptyRequest = AppRequest<
    undefined,
    undefined,
    undefined,
    undefined
>