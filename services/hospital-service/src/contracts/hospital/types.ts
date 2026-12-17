import type { Request as ExpressRequest } from "express";
import type {
    HospitalCreationBody,
    HospitalUpdaionBody,
    UpdateHospitalPathParam,
    GetHospitalPathParam,
    GetHospitalsPathParam,
    GetHospitalsSummaryPathParam,
    AssignDoctor,
    RemoveDoctorAssignmentPathParam
} from "../hospital/schema.js";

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

export type HospitalCreationReq = AppRequest<
    undefined,
    HospitalCreationBody,
    undefined,
    Express.Multer.File
>;

export type HospitalUpdationReq = AppRequest<
    undefined,
    HospitalUpdaionBody,
    UpdateHospitalPathParam,
    Express.Multer.File
>;

export type HospitalGetReq = AppRequest<
    undefined,
    undefined,
    GetHospitalPathParam,
    undefined
>;

export type HospitalsGetReq = AppRequest<
    GetHospitalsPathParam,
    undefined,
    undefined,
    undefined
>;

export type HospitalsSummaryGetReq = AppRequest<
    GetHospitalsSummaryPathParam,
    undefined,
    undefined,
    undefined
>;

export type DoctorAssignMentReq = AppRequest<
    undefined,
    AssignDoctor,
    undefined,
    undefined
>;

export type RemoveDoctorAssignmentReq = AppRequest<
    undefined,
    undefined,
    RemoveDoctorAssignmentPathParam,
    undefined
>;

export type emptyRequest = AppRequest<
    undefined,
    undefined,
    undefined
>;
