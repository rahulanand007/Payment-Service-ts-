import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import { AppError, errorHandler } from "./error/AppError";
import { startSchedulers } from "./api/v1/scheduler";
import logger from "./logger";
import startBroker from "./messageBrokers/brokers/startBroker";

const PORT = process.env.PORT || 5000;

process.on("unhandledRejection", (reason: Error) => {
    logger.error("Unhandled Rejection:", reason);
    throw reason;
});

process.on("uncaughtException", (error: AppError) => {
    logger.error("Uncaught Exception:", error);
    errorHandler.handleError(error);
    if (!errorHandler.isTrustedError(error)) {
        process.exit(1);
    }
});

const startServer = async () => {
    await startBroker().catch((err) => {
        logger.error("❌ Failed to start broker", err);
        process.exit(1);
    });

    app.listen(PORT, () => {
        logger.info(`Payment Service is Up On Port: ${PORT}`);
        startSchedulers()
    });
};

startServer();
