import { SendMessageCommand } from '@aws-sdk/client-sqs';
import { sqsClient } from '../broker';
import { baseURL } from '../../constants/url.constants';

//REVIEW - Need to review
export const sendPaymentCompletedEvent = async (payload: {
  paymentId: string;
  orderId: string;
  amount: number;
  status: string;
  timestamp: string;
}) => {
  try {
    const command = new SendMessageCommand({
      QueueUrl: baseURL.PAYMENT_TO_ORDER_QUEUE_URL,
      MessageBody: JSON.stringify(payload),
    });

    await sqsClient.send(command);
    console.log('Payment completed event sent to SQS');
  } catch (error) {
    console.error('Failed to send SQS message:', error);
    throw error;
  }
};
