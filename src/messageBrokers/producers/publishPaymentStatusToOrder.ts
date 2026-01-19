import { IPaymentDetails } from "../Interfaces/MessageType";
import { BrokerTopics, PaymentEventDetails } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishPaymentSuccessToOrder = async ({
    data,
    type,
    corelationId,
}: {
    type: PaymentEventDetails;
    data: IPaymentDetails;
    corelationId?: string;
}): Promise<void> => {
    await publish(BrokerTopics.PAYMENT_SUCCESS, {
        data,
        type,
        corelationId,
    });
    console.log("-------------->payment success published")
};


export const publishPaymentFailedToOrder = async ({
    data,
    type,
    corelationId,
}: {
    type: PaymentEventDetails;
    data: IPaymentDetails;
    corelationId?: string;
}): Promise<void> => {
    await publish(BrokerTopics.PAYMENT_FAILED, {
        data,
        type,
        corelationId,
    });
    console.log("-------------->payment failed published")

};