import { axiosInstance } from "../../config/axios.config";
import { baseURL, SERVICE_NAMES } from "../../constants/url.constants";

const getOrderById = async (orderId: string) => {
  try {
     const response = await axiosInstance.get(
      `${baseURL.ORDER_SERVICE_URL}/api/v1/order/${orderId}`,
    );
    return response;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error:any) {
    error.serviceName = SERVICE_NAMES.ORDER_SERVICE;
    throw error;
  }
};


export const orderClient ={
    getOrderById
}
