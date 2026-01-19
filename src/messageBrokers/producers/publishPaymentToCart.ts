import { ICartPaymentDetails } from "../Interfaces/MessageType";
import { BrokerTopics, CartEventDetails } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishPaymentSuccessToCart = async ({
    data,
    type,
    corelationId,
}: {
    type: CartEventDetails;
    data: ICartPaymentDetails;
    corelationId?: string;
}): Promise<void> => {
    await publish(BrokerTopics.PAYMENT_SUCCESS_CART, {
        data,
        type,
        corelationId,
    });
};