import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { socketAuthMiddleware } from "../middlewares/auth/socketAuthMiddleware.js";
import { SOCKET_ROOM_KEYS } from "../constants/web-socket.constant.js";


let io: Server;

export async function initWebSocket(server: HttpServer) {
    const allowedOrigins = [
        process.env.FRONTEND_ADMIN_URL,
        process.env.FRONTEND_USER_URL
    ].filter((origin): origin is string => Boolean(origin));


    io = new Server(server, {
        path: "/ws/notifications",
        cors: {
            origin: allowedOrigins,
            credentials: true
        }
    });

    io.use(socketAuthMiddleware);

    io.on("connection", (socket: Socket) => {
        const userId = socket.data.userId;
        const roomKey = SOCKET_ROOM_KEYS.USER_NOTIFICATION(userId)

        console.log(`User connected: ${userId}`);

        socket.join(roomKey);

        socket.on("disconnect", (reason) => {
            console.log(`User disconnected: ${userId}`, reason);
        });
    });

    io.engine.on("connection_error", (error) => {
        console.log("Socket.IO connection error:", error.message);
    });
}

export function getIO() {
    if (!io) {
        throw new Error("WebSocket is not initialized");
    }

    return io;
}