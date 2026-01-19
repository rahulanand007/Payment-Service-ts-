# 💳 Payment Service

This is the microservice responsible for handling all payment operations in the KKS system. It supports payment initiation, success/failure webhooks, queue-based communication with the order service, and integration with Razorpay.


## 🐳 Run Locally with Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/<your-org>/kks_payment_service.git
cd kks_payment_service

2. Configure Environment Variables

Create a .env file in the root directory with the following content:

PORT=5001
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=ap-south-1

ORDER_EVENT_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/xyz/order-queue
PAYMENT_TO_ORDER_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/xyz/payment-queue

DATABASE_URL=postgresql://<postgres_user>:<postgres_password>@localhost:5432/payment_service

RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret



- Run script - npm run script:sqs

3. Start the Service

Ensure Docker and Docker Compose are installed.

Run:

docker-compose up --build

This will:

    Build the kks-payment-service Docker image

    Start the service and a local postgres container

    Map ports (by default, the service runs on port 5001)

🌐 Access the Service

Once running, the service will be available at:

http://localhost:5001

📍 Health Check URL:

http://localhost:5001/api/v1/health


DATABASE_URL=postgresql://<postgres_user>:<postgres_password>@localhost:5432/payment_service

Then restart:

docker-compose down
docker-compose up --build

Make sure:

    Your Atlas IP whitelist allows access from your Docker host

    You replace <username>, <password>, and <cluster> with your actual MongoDB Atlas credentials

🛑 Stop the Service

To stop services:

docker-compose down

----------------------------------------------------------------------------------------------
🛒 Steps to Create an Order with Payment
1. Create an Order

Use the Order Service to create an order:

POST {{localhost}}/api/v1/order

✅ Response will include the generated orderId.
2. Event Triggered Automatically

Once the order is created:

    The Order Service will send an event to the Payment Service

    A payment record with pending status will be created in the Payment Service

3. Initiate the Payment

Use the orderId you received from step 1:

POST {{localhost}}/api/v1/payment/initiate

🔁 You’ll receive razorpayOrder.id in the response — this is used by the Razorpay SDK on the client-side for processing the payment.
4. Razorpay Webhook

After the customer pays:

    Razorpay will call your configured webhook

    Payment status will be updated to success or failed

5. Event Sent to Order Service

Finally, the Payment Service sends an event back to the Order Service to update the order’s status.
--------------------------------------------------------------
🛠 Tech Stack

    Node.js (TypeScript)

    Express

    Postgres / Prisma

    Razorpay Integration

    AWS SQS

    Docker & Docker Compose

👨‍💻 Author

Rahul Anand