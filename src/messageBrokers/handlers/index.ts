// src/brokerHandlers/index.ts
import type { MessageHandlerRegistry } from "../Interfaces/MessageBroker";
import { BrokerTopics } from "../Interfaces/topics";

import { handleOrderCreated } from "./handleOrderCreated";

export const brokerHandlers: MessageHandlerRegistry = {
    [BrokerTopics.ORDER_CREATED]: [handleOrderCreated],
};
