import dotenv from "dotenv";
import { BrokerTopics } from "./Interfaces/topics";
dotenv.config();

export const queueTopicMap: Record<string, BrokerTopics[]> = {
    [process.env.PAYMENT_SUCCESS_ORDER!]: [BrokerTopics.PAYMENT_SUCCESS],
    [process.env.PAYMENT_FAILED_ORDER!]: [BrokerTopics.PAYMENT_FAILED],
    [process.env.PAYMENT_SUCCESS_CART!]: [BrokerTopics.PAYMENT_SUCCESS_CART],
    [process.env.ORDER_CREATED_PAYMENT!]: [BrokerTopics.ORDER_CREATED],
    [process.env.PAYMENT_RELEASE_INVENTORY!]: [BrokerTopics.RELEASE_RESERVATION],
    [process.env.PAYMENT_FAILED_COMMUNICATION!]: [BrokerTopics.PAYMENT_FAILED],
};
