import { deliveryClient } from "./delivery.client"

const getRiderEarnings = async(periodStart: Date, periodEnd: Date)=>{
    const earnings = await deliveryClient.getRiderEarnings(periodStart, periodEnd)
    return earnings.data
}


export const deliveryService ={
    getRiderEarnings
}
