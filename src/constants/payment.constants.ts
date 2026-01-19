export const paymentEvents ={
    PAYMENT_CAPTURED :'payment.captured',
    PAYMENT_FAILED:'payment.failed',
    ORDER_PAID:'order.paid',
    MAX_MESSAGES : 10,
    WAIT_TIME_SECONDS : 20
}

export const paymentMessages ={
    PAYMENT_CREATED :'Payment Created',
    PAYMENT_INITIATED: 'Payment Initiated',
    PAYMENTS_FOUND: 'Payments Found',
    PAYMENT_FOUND:'Payment Found',
    NO_PAYMENT_FOUND:'No payment found',
    CANT_INITIATE_PAYMENT_WITH_VPA_IN_TEST_MODE:'Cannot initiate payment with VPA in test mode',
    EARNINGS_FOUND: 'Earnings found',
    BALANCE_FOUND: 'Balance found sucessfully',
    CANNOT_REFUND_UNPAID_ORDER: 'Cannot refund unpaid order',
    REFUND_INITIATED: 'Refund initiated successfully'
}


export const orderMessages = {
    ORDER_NOT_FOUND :'Order not found'
}

export const paymentMethodMessages = {
  PAYMENT_METHOD_ALREADY_EXISTS: 'Payment method already exists',
  PAYMENT_METHOD_CREATED: 'Method registered',
  PAYMENT_METHODS_FOUND: 'Payment methods found',
  NO_PAYMENT_METHODS_FOUND: 'No payment methods found',
  PAYMENT_METHOD_NOT_FOUND: 'Payment method not found',
  PAYMENT_METHOD_TYPE_REQUIRED: 'Payment method type is required',
  USER_ID_REQUIRED: 'User Id is required',
  CARD_LAST4_REQUIRED: 'Card Last 4 Digit is required for CARD type',
  CARD_EXP_MONTH_REQUIRED: 'Card Expiry Month is required for CARD type',
  CARD_EXP_YEAR_REQUIRED: 'Card Expiry Year is required for CARD type',
  CARD_TOKEN_REQUIRED: 'Card Token is required for CARD type',
  UPI_ID_REQUIRED: 'UPI ID is required for UPI type',
  BANK_NAME_REQUIRED: 'Bank Name is required for NETBANKING type',
  WALLET_NAME_REQUIRED: 'Wallet Name is required for WALLET type',
  PAYMENT_METHOD_PAGE_FETCHED: 'Payment methods fetched successfully',
}

export const UPI_APPS = [
    { key: 'gpay', label: 'Google Pay', androidPackage: 'com.google.android.apps.nbu.paisa.user',active:true },
    { key: 'cred', label: 'CRED', androidPackage: 'com.dreamplug.androidapp',active:true },
    { key: 'paytm', label: 'PayTM', androidPackage: 'net.one97.paytm',active:true },
    { key: 'phonepe', label: 'PhonePe', androidPackage: 'com.phonepe.app' ,active:true},
    { key: 'amazonpay', label: 'Amazon Pay', androidPackage: 'in.amazon.mShop.android.shopping', active:true },
  ];


export const paymentZodMessages = {
  SHOP_ID_REQUIRED: "shopId is required",
  SHOP_ID_INVALID: "Invalid shopId format",
  INVALID_START_DATE: "Invalid start date",
  INVALID_END_DATE: "Invalid end date",
  INVALID_PAGE: "page must be a positive integer",
  INVALID_LIMIT: "limit must be a positive integer",
  ORDER_ID_REQUIRED:"orderId is required"
};
