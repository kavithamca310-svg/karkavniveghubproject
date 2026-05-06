import { StockValidationItemResult } from "./stock-validation-item-result";
export interface StockValidationResponse {
  allAvailable: boolean;
  results: StockValidationItemResult[];
}
