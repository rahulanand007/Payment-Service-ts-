/*NOTE - NEED to add these creds in the env (No need to initialize this sdk, keys automatically picked from env)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_REGION=ap-south-1
*/
import { SQSClient } from '@aws-sdk/client-sqs';

export const sqsClient = new SQSClient({
  region: process.env.AWS_REGION || 'ap-south-1', 
});
