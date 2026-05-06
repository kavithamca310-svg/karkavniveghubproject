import { Injectable } from '@angular/core';
import { Order } from '../models/order';
import { Observable } from 'rxjs';
import { HttpClient ,HttpParams} from '@angular/common/http';
import { PageResponse } from '../models/page-response';
import { environment } from 'src/environments/environment';
@Injectable({
  providedIn: 'root',
})
export class OrderService {
private baseUrl=`${environment.apiUrl}/api/orders`
//private baseUrl = 'http://localhost:8081/oauth-service/api/orders';
constructor(private http: HttpClient) {}
placeOrder(order: Order): Observable<any> {
  return this.http.post(this.baseUrl+"/createOrder", order);
}
 getOrders(page = 0, size = 10, keyword?: string)
    : Observable<PageResponse<Order>> {

    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (keyword) {
      params = params.set('keyword', keyword);
    }

    return this.http.get<PageResponse<Order>>(this.baseUrl+"/getOrders", { params });
  }
 getActiveOrder(retailerMobile: string) {
  return this.http.get<any>(`${this.baseUrl}/active`, {
    params: { retailerMobile }
  });
}
getOrderByOrderNumber(orderNumber: string) {
  return this.http.get(`${this.baseUrl}/${orderNumber}`);
}
 getInvoicePdf(orderId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${orderId}/invoice`, {
      responseType: 'blob'
    });
  }
}
