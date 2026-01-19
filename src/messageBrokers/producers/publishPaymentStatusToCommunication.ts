import { IHandelPaymentFailed } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishPaymentFailedToCommunication = async (payload: IHandelPaymentFailed): Promise<void> => {
    await publish(BrokerTopics.PAYMENT_FAILED, payload);
};

//Example
/**  
 * await publishPaymentFailedToCommunication({
        type: PaymentEventDetails.PAYMENT_FAILED,
        data: {
            orderId: "ORDER-123",
            userId: "6841b9aa9c698109dd73bbc4",
            amount: 100,
        },
    });
*/