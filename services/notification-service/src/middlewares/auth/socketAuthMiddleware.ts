import type { Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { APIError } from "../../error/APIError.js";
import * as userGrpcService from "../../services/user.grpc.service.js";
import { STATUS_CODES, ALLOWED_ROLES, USER_STATUS, type UserRole } from "../../constants/index.js";


export async function socketAuthMiddleware(socket: Socket, next: (err?: Error) => void) {
    const token = socket.handshake.auth.token;
    if (typeof token !== "string" || !token) {
        return next(new APIError(
            STATUS_CODES.UNAUTHORIZED,
            "Authentication required"
        ));
    }

    try {
        const secret = process.env.ACCESS_TOKEN_SECRET;
        if (!secret) {
            return next(new APIError(
                STATUS_CODES.INTERNAL_SERVER_ERROR,
                "Internal server error"
            ));
        }

        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
        });

        if (
            typeof decoded === "string" ||
            typeof decoded.sub !== "string" ||
            typeof decoded.role !== "string"
        ) {
            throw new APIError(
                STATUS_CODES.UNAUTHORIZED,
                "Invalid access token"
            );
        }

        const { sub, role } = decoded;

        if (!ALLOWED_ROLES.includes(role)) {
            return next(
                new APIError(
                    STATUS_CODES.UNAUTHORIZED,
                    "Invalid access token"
                )
            );
        }

        const user = await userGrpcService.getUser(sub);
        if (!user || user.status !== USER_STATUS.ACTIVE) {
            return next(new APIError(
                STATUS_CODES.NOT_FOUND,
                'User not found or inactive'
            ));
        }

        if (user.role !== role) {
            return next(
                new APIError(
                    STATUS_CODES.FORBIDDEN,
                    "You are not authorized to access this resource"
                )
            );
        }

        socket.data.userId = user.user_id;
        socket.data.role = user.role;
        return next();

    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return next(new APIError(
                STATUS_CODES.UNAUTHORIZED,
                "Access token has expired"
            ));
        }

        if (error instanceof jwt.JsonWebTokenError) {
            return next(new APIError(
                STATUS_CODES.UNAUTHORIZED,
                "Invalid access token"
            ));
        }

        return next(new APIError(
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            "Authentication failed"
        ));
    }
}