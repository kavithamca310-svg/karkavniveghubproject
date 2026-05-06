import { StockStatus } from "./stock-status";
export interface StockValidationItemResult {
    productId: number;
  requestedQty: number;
  availableQty: number;
  shortageQty: number;
  status: StockStatus;
  message: string;
}
