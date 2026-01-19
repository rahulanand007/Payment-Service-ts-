import { paymentService } from "../../api/v1/modules/payment/payment.service";
import { OrderCreatedEventPayload } from "../Interfaces/MessageType";

export const handleOrderCreated = async (payload: OrderCreatedEventPayload) => {
    console.log("Processing OrderCreated event:", payload);
    await paymentService.createPayment(payload.data)
    
};
