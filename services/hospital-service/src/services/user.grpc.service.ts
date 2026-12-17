import grpc from '@grpc/grpc-js';
import userClient from '../grpc/client/user.grpc.client.js';
import doctorClient from '../grpc/client/doctor.grpc.client.js';

interface GetUserResponse {
    user_id: string;
    first_name: string;
    role: string,
    status: string
}
export function getUser(userId: string): Promise<any> {
    return new Promise((resolve, reject) => {
        userClient.getUser(
            { user_id: userId },
            (error: grpc.ServiceError | null, response: GetUserResponse) => {
                if (error) {
                    return reject(error);
                }

                resolve(response);
            }
        );
    });
}

interface GetAdminAssociatedHospRes {
    hospital_ids: string[];
}
export function getAdminAssociatedHospIds(): Promise<GetAdminAssociatedHospRes> {
    return new Promise((resolve, reject) => {
        userClient.getInvitedHospitalIds(
            {},
            (error: grpc.ServiceError | null, response: GetAdminAssociatedHospRes) => {
                if (error) {
                    return reject(error);
                }

                resolve(response);
            }
        );
    });
}

interface CheckDoctorProfileResponse {
    profile_completed: boolean;
}

export function checkDoctorProfile(
    doctorId: string
): Promise<CheckDoctorProfileResponse> {
    return new Promise((resolve, reject) => {
        doctorClient.checkDoctorProfile(
            { doctor_id: doctorId },
            (
                error: grpc.ServiceError | null,
                response: CheckDoctorProfileResponse
            ) => {
                if (error) {
                    return reject(error);
                }

                resolve(response);
            }
        );
    });
}