import { orderClient } from "./order.client"

const getOrderById = async(orderId:string)=>{
    const order = await orderClient.getOrderById(orderId)
    return order.data
}


export const orderService ={
    getOrderById
}