import type { Request as ExpressRequest } from "express";
import type {
    createDoctorProfileBody,
    udpateDoctorProfileBody
} from "./schema.js";

type AuthenticatedUser = {
    userId: string;
    role: string;
};

type AppRequest<
    TQuery = undefined,
    TBody = undefined,
    TParams = undefined,
    TFile = undefined,
> = {
    query: Readonly<TQuery>;
    body: Readonly<TBody>;
    params: Readonly<TParams>;
    user?: Readonly<AuthenticatedUser>;
    file?: TFile;
    raw: Readonly<ExpressRequest>;
};

export type createDoctorProfileRequest = AppRequest<
    undefined,
    createDoctorProfileBody,
    undefined,
    undefined
>;

export type updateDoctorProfileRequest = AppRequest<
    undefined,
    udpateDoctorProfileBody,
    undefined,
    undefined
>;

export type emptyRequest = AppRequest<
    undefined,
    undefined,
    undefined,
    undefined
>;