import { axiosInstance } from "../../config/axios.config";
import { baseURL, SERVICE_NAMES } from "../../constants/url.constants";

const getRiderEarnings = async (periodStart: Date, periodEnd: Date) => {
  try {
     const response = await axiosInstance.get(
      `${baseURL.DELIVERY_SERVICE_URL}/api/v1/earning/`,
      {
      params: { startDate: periodStart.toISOString(), endDate: periodEnd.toISOString() },
    }
    );
    return response.data;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error:any) {
    error.serviceName = SERVICE_NAMES.DELIVERY_SERVICE;
    throw error;
  }
};


export const deliveryClient ={
    getRiderEarnings
}
