import {
    type ServerUnaryCall,
    type sendUnaryData,
    status,
} from '@grpc/grpc-js';
import * as userService from "../../services/user.service.js";
import * as userRepository from "../../repositories/user.repository.js";
import * as invitationRepository from "../../repositories/invitation.repository.js";
import { USER_STATUS } from '../../constants/user.constants.js';

interface GetUserRequest {
    user_id: string;
}

interface GetUserResponse {
    user_id: string;
    email: string;
    role: string,
    status: string
}

export const getUser = async (
    call: ServerUnaryCall<GetUserRequest, GetUserResponse>,
    callback: sendUnaryData<GetUserResponse>
): Promise<void> => {
    try {
        const userId = call.request.user_id;

        // Actual business logic through service layer
        const user = await userService.getUserVerificationInfo(userId);

        if (!user) {
            callback({
                code: status.NOT_FOUND,
                message: 'User not found',
            });
            return;
        }

        callback(null, {
            user_id: user.id,
            email: user.email,
            role: user.role,
            status: user.status
        });
    } catch (error) {
        callback({
            code: status.INTERNAL,
            message: 'Internal server error',
        });
    }
};


export interface GetInvitedHospitalIdsRequest { }
export interface GetInvitedHospitalIdsResponse {
    hospital_ids: string[];
}

export const getAdminAssociatedHospIds = async (
    call: ServerUnaryCall<GetInvitedHospitalIdsRequest, GetInvitedHospitalIdsResponse>,
    callback: sendUnaryData<GetInvitedHospitalIdsResponse>) => {
    try {
        const hospitalIds = await invitationRepository.getAdminAssociatedHospitals();
        callback(null, {
            hospital_ids: hospitalIds
        });
    } catch (error) {
        callback(error as Error, null);
    }
}

export interface VerifyDoctorLicenseRequest {
    user_id: string;
    license_number: string;
}
export interface VerifyDoctorLicenseResponse {
    is_verified: boolean;
    message: string;
}
export async function verifyDoctorLicense(
    call: ServerUnaryCall<VerifyDoctorLicenseRequest, VerifyDoctorLicenseResponse>,
    callback: sendUnaryData<VerifyDoctorLicenseResponse>
) {
    try {
        const { user_id, license_number } = call.request;

        if (!user_id || !license_number?.trim()) {
            return callback({
                code: status.INVALID_ARGUMENT,
                message: "User ID and license number are required",
            });
        }

        const user = await userRepository.getUserById(user_id);

        if (!user || user.status !== USER_STATUS.ACTIVE) {
            return callback({
                code: status.NOT_FOUND,
                message: "User not found",
            });
        }

        const exists = await userRepository.doctorLicenseExists(
            user.email,
            license_number
        );

        if (!exists) {
            return callback({
                code: status.PERMISSION_DENIED,
                message: "Doctor license verification failed",
            });
        }

        callback(null, {
            is_verified: true,
            message: "Doctor license verified successfully",
        });

    } catch (error) {
        callback({
            code: status.INTERNAL,
            message: 'Internal server error',
        });
    }
}