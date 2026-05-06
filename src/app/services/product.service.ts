import { Injectable } from '@angular/core';
import { HttpClient,HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Products } from '../models/Products';
import { PageResponse } from '../models/page-response';
import { environment } from 'src/environments/environment';
@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private baseUrl=`${environment.apiUrl}/api/products`
   //private baseUrl = 'http://localhost:8081/oauth-service/api/products';
    constructor(private http: HttpClient) {}
   getProducts(
  page: number = 0,
  size: number = 10,
  filters?: any 
): Observable<PageResponse<Products>> {

  let params = new HttpParams()
    .set('page', page)
    .set('size', size);

  if (filters) {
    if (filters.name) {
      params = params.set('name', filters.name);
    }

    if (filters.category) {
      params = params.set('category', filters.category);
    }

    if (filters.keyword) {
      params = params.set('keyword', filters.keyword);
    }
if (filters.names && Array.isArray(filters.names)) {
      filters.names.forEach((n: string) => {
        params = params.append('names', n);
      });
    }
    if (filters.minPrice != null) {
      params = params.set('minPrice', filters.minPrice);
    }

    if (filters.maxPrice != null) {
      params = params.set('maxPrice', filters.maxPrice);
    }
  }
console.log('Final params:', params.toString());
  return this.http.get<PageResponse<Products>>(this.baseUrl, { params });
}
 validateCartStock(items: { productId: number; requestedQty: number }[]) {
  return this.http.post<any>(`${this.baseUrl}/validate`, { items });
}
}
