import { IInventoryPaymentDetails } from "../Interfaces/MessageType";
import { BrokerTopics, InventoryEventDetails } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishPaymentReleaseInventory = async ({
    data,
    type,
    corelationId,
}: {
    type: InventoryEventDetails;
    data: IInventoryPaymentDetails;
    corelationId?: string;
}): Promise<void> => {
    await publish(BrokerTopics.RELEASE_RESERVATION, {
        data,
        type,
        corelationId,
    });
};
