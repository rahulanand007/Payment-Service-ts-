import express from 'express';
import validateRequest from '../../../../middlewares/requestValidator';
import { paymentController } from './payment.controller';
import { getAllPaymentsQueryZodSchema, getPaymentMethodsZodSchema, getShopBalanceQueryZodSchema, getShopEarningsQueryZodSchema, initiatePaymentSchema, initiateRefundSchema, orderIdZodSchema, paymentIdZodSchema, registerPaymentMethodZodSchema } from './payment.validations';
import { razorpayWebhookHandler } from './payment.webhook';

const paymentRouter = express.Router();

paymentRouter.post("/create", paymentController.createPayment);
paymentRouter.post("/initiate", validateRequest({body:initiatePaymentSchema}),paymentController.initiatePayment);

paymentRouter.post(
  "/refund/initiate",
  validateRequest(initiateRefundSchema),
  paymentController.initiateRefund
);

paymentRouter.post('/method',validateRequest(registerPaymentMethodZodSchema),paymentController.registerPaymentMethod);
paymentRouter.get('/method',validateRequest(getPaymentMethodsZodSchema),paymentController.getPaymentMethods);

paymentRouter.get('/',validateRequest({query:getAllPaymentsQueryZodSchema}),paymentController.getAllPayments);

paymentRouter.get(
  "/earnings",
  validateRequest(getShopEarningsQueryZodSchema),
  paymentController.getShopEarnings
);

paymentRouter.get(
  "/balance",
  validateRequest(getShopBalanceQueryZodSchema),
  paymentController.getShopBalance
);

paymentRouter.get('/:paymentId',validateRequest({params:paymentIdZodSchema}),paymentController.getPaymentByPaymentId)
paymentRouter.get('/order/:orderId',validateRequest({params:orderIdZodSchema}),paymentController.getPaymentByOrderId);

paymentRouter.use("/webhook", express.json({ type: "application/json" }), razorpayWebhookHandler);

export default paymentRouter;
