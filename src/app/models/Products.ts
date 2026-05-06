export interface Products {
  id: number;
  name: string;
  category?: string;
  sellingprice: number;
  qty: number;
  minimumOrderQuantity: number;
  imageUrl: string;
  subTotal:number;
}
