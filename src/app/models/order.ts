import { OrderItem } from "./order-item";
export interface Order {
  orderId?: number;
  orderMode: string;
  totalAmount: number;
  deliveryCharge: number;
  finalAmount: number;
  totalQuantity: number;
  items: OrderItem[];
  orderNumber?:string;
  orderedDate?: string;
  paymentStatus?:string;
  paymentMethod?:String;
  status?:string;
  deliveryDate?: string;
}
