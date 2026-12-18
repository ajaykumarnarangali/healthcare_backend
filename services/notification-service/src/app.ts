import express from "express";
import {
    connectDatabase,
    connectRabbitMQ,
    initRabbitMQ,
    expressLoader
} from "./loaders/init.js";
import { startNotificationConsumers } from "./consumers/index.js";

const app = express();


async function Loader() {
    await connectDatabase();
    await connectRabbitMQ();
    await initRabbitMQ();
    startNotificationConsumers();
    expressLoader(app);
}

export {
    Loader,
    app
}