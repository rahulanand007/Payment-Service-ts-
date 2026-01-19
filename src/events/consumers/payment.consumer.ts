import { ReceiveMessageCommand, DeleteMessageCommand } from '@aws-sdk/client-sqs';
import { sqsClient } from '../broker'; 
import logger from '../../logger';
import { paymentService } from '../../api/v1/modules/payment/payment.service';
import { OrderCreatedEventPayload } from '../../api/v1/modules/payment/payment.types';
import { baseURL } from '../../constants/url.constants';
import { paymentEvents } from '../../constants/payment.constants';

// export const startOrderCreatedEventConsumer = async (): Promise<void> => {
//   const ORDER_EVENT_QUEUE_URL =baseURL.ORDER_EVENT_QUEUE_URL;
//   const MAX_MESSAGES = paymentEvents.MAX_MESSAGES;
//   const WAIT_TIME_SECONDS = paymentEvents.WAIT_TIME_SECONDS;
//   if (!ORDER_EVENT_QUEUE_URL) {
//     logger.error('ORDER_EVENT_QUEUE_URL not set');
//     return;
//   }

//   logger.info('Starting OrderCreatedEventConsumer...');

//   const pollMessages = async () => {
//     try {
//       const command = new ReceiveMessageCommand({
//         QueueUrl: ORDER_EVENT_QUEUE_URL,
//         MaxNumberOfMessages: MAX_MESSAGES,
//         WaitTimeSeconds: WAIT_TIME_SECONDS,
//       });

//       const response = await sqsClient.send(command);

//       if (!response.Messages || response.Messages.length === 0) {
//         return setImmediate(pollMessages); 
//       }
//       for (const message of response.Messages) {
//         try {
//           const payload: OrderCreatedEventPayload = JSON.parse(message.Body || '{}');
//           await paymentService.createPayment({
//             _id: payload.orderId,
//             correlationId: payload.correlationId,
//             userId: payload.userId,
//             shopId: payload.shopId,
//             totalAmount: payload.amount,
//             taxes: payload.taxes,
//             deliveryFee: payload.deliveryFee,
//             platformFee: payload.platformFee,
//             cartHandlingFee: payload.cartHandlingFee,
//             items: payload.items,
//             paymentMetadata: {  //TODO - Need to make this dynamic later
//               method: 'online',  
//               gateway: 'razorpay',
//               transactionId: undefined,
//               currency: 'INR',
//             },
//           });

//           logger.info(`Payment created for order ${payload.orderId}`);

//           await sqsClient.send(new DeleteMessageCommand({
//             QueueUrl: ORDER_EVENT_QUEUE_URL,
//             ReceiptHandle: message.ReceiptHandle!,
//           }));
//         } catch (err) {
//           logger.error(`Error processing message [${message.MessageId}]:`, err);
//         }
//       }
//     } catch (err) {
//       logger.error('Error receiving messages from SQS:', err);
//     }

//     setImmediate(pollMessages);
//   };

//   pollMessages();
// };
