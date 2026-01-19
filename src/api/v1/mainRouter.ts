import express from "express"
import paymentRouter from "./modules/payment/payment.route";
import healthRouter from "./modules/health/health.route";
import payoutRouter from "./modules/payout/payout.route";

const mainRouter = express.Router();

mainRouter.use('/health',healthRouter)
mainRouter.use('/payment',paymentRouter)
mainRouter.use('/payout',payoutRouter)

export default mainRouter;
