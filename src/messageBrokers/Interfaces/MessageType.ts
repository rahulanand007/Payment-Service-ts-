import { OrderCreated } from "./topics";

export interface IPaymentDetails {
    orderId: string;
    paymentId?: string;
    status: string;
    paymentMetadata?: {
        gateway?: string;
        method?: string;
        transactionId?: string;
        paidAt?: string;
        currency?: string;
    };
    timestamp: string;
}

export interface ICartPaymentDetails {
    cartId: string;
    paymentId: string;
    status: string;
    timestamp: string;
}

export interface IInventoryPaymentDetails {
    orderId: string;
    paymentId?: string;
    status: string;
    timestamp: string;
}

export interface OrderCreatedPayload {
    orderId: string;
    userId: string;
    shopId: string;
    amount: number;
    correlationId: string;
    paymentStatus: string;
    orderStatus: string;
    taxes?: {
        taxAmount?: number;
        [key: string]: any;
    };
    deliveryFee?: number;
    platformFee?: number;
    cartHandlingFee?: number;
    items?: {
        productId: string;
        productName: string;
        productImage?: string;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
        productDiscount?: number;
    }[];
    paymentMetadata: {
        gateway: string;
        currency: string;
    };
}

export interface OrderCreatedEventPayload {
    type: OrderCreated.ORDER_CREATED;
    data: OrderCreatedPayload;
    corelationId?: string;
}

export interface IHandelPaymentFailed {
    data: {
        orderId: string;
        userId: string;
        amount: number;
    };
    type: string;
    corelationId?: string;
}
