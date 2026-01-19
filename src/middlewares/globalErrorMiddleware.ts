import { NextFunction, Request, Response } from 'express';
import { httpStatusCode, messages } from '../constants/common.constants';
import { AppError, errorHandler } from '../error/AppError';
import { sendResponse } from '../utils/sendResponse';
import { AxiosError } from 'axios';
import logger from '../logger';
import { handleAxiosError } from '../error/AxiosError';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const globalErrorHandler = async (err: Error |AppError, req: Request, res: Response,next:NextFunction): Promise<void> => {
  console.log(err)

   const razorpayError = (err as any)?.error;
  if (razorpayError?.code && razorpayError?.description) {
    logger.error("RazorpayError: ", err);

    sendResponse(res, {
      message: `[Razorpay]: ${razorpayError.description}`,
      statusCode: httpStatusCode.BAD_REQUEST,
      success: false,
    });
    return;
  }

  // Axios Error Handling
  if ((err as AxiosError).isAxiosError) {
  const axiosErr = err as AxiosError;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const serviceName = (err as any).serviceName;
  const axiosHandled = handleAxiosError(axiosErr, serviceName);
  sendResponse(res, axiosHandled);
  return
}

  if (!(err instanceof AppError)) {
    logger.error(err);
    sendResponse(res, {
      message: messages.SOMETHING_WENT_WRONG,
      statusCode: httpStatusCode.INTERNAL_SERVER_ERROR,
      success: false,
    });
    return;
  }

  const errDetails = await errorHandler.handleError(err);
  const { message, statusCode, success } = errDetails || {};
  sendResponse(res, {
    message,
    statusCode,
    success,
  });
};
