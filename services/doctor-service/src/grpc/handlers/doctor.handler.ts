import grpc from '@grpc/grpc-js';
import { z } from "zod";
import * as DoctorRepository from "../../repositories/doctor.repository.js";

interface CheckDoctorProfileRequest {
    doctor_id: string;
}
interface CheckDoctorProfileResponse {
    doctor_id: string;
    profile_completed: boolean;
}
export async function CheckDoctorProfile(
    call: grpc.ServerUnaryCall<CheckDoctorProfileRequest, CheckDoctorProfileResponse>,
    callback: grpc.sendUnaryData<CheckDoctorProfileResponse>
) {
    try {
        const doctorIdSchema = z.string().min(1, "Doctor ID is required").uuid("Invalid doctor ID");
        const { doctor_id } = call.request;
        const validation = doctorIdSchema.safeParse(doctor_id);

        if (!validation.success) {
            callback({
                code: grpc.status.INVALID_ARGUMENT,
                message: validation.error.issues[0]?.message ?? "Invalid doctor ID"
            });
            return;
        }
        const doctorProfile = await DoctorRepository.getDoctorProfile(doctor_id);

        callback(null, {
            doctor_id,
            profile_completed: !!doctorProfile
        });
    } catch (error) {
        callback({
            code: grpc.status.INTERNAL,
            message: 'Internal server error'
        });
    }
}