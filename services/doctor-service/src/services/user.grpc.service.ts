import grpc from '@grpc/grpc-js';
import userClient from '../grpc/client/user.grpc.client.js';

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

export interface VerifyDoctorLicenseResponse {
    is_verified: boolean;
    message: string;
}

export function VerifyDoctorLicense(userId: string, licenseNumber: string): Promise<any> {
    return new Promise((resolve, reject) => {
        userClient.VerifyDoctorLicense(
            {
                user_id: userId,
                license_number: licenseNumber,
            },
            (error: grpc.ServiceError | null, response: GetUserResponse) => {
                if (error) {
                    return reject(error);
                }

                resolve(response);
            }
        )
    });
}
