import { Router } from "express";
import { approvePayouts, completePayouts, getAllPayouts, getShopPayouts, rejectPayouts, runSchedulerManually } from "./payout.controller";
import validateRequest from "../../../../middlewares/requestValidator";
import { approvePayoutsValidator, completePayoutsZodValidator, getShopPayoutsZodSchema, rejectPayoutsValidator, runSchedulerValidator } from "./payout.validator";

const payoutRouter = Router();

payoutRouter.get("/admin/all", getAllPayouts);

payoutRouter.get(
  "/shop/:shopId",
  validateRequest(getShopPayoutsZodSchema),
  getShopPayouts
);

payoutRouter.patch('/admin/approve', validateRequest(approvePayoutsValidator),approvePayouts)

payoutRouter.patch('/admin/reject', validateRequest(rejectPayoutsValidator),rejectPayouts)

payoutRouter.post(
  "/admin/run-scheduler",
  validateRequest(runSchedulerValidator),
  runSchedulerManually
);

payoutRouter.patch(
  '/admin/complete',
  validateRequest(completePayoutsZodValidator),
  completePayouts
);


export default payoutRouter;
