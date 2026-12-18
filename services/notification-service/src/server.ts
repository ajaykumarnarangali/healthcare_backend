import { Loader, app } from './app.js';
import http from "node:http";
import dotenv from "dotenv";
import { initWebSocket } from './loaders/socketLoader.js';
dotenv.config();


(async () => {
    await Loader();
    const PORT = process.env.PORT || 3001;

    const server = http.createServer(app);
    initWebSocket(server);

    server.listen(PORT, () => {
        console.log("Server running successfully on port", PORT);
    });
})();