import { Injectable } from '@angular/core';
import { Products } from '../models/Products';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartItems: Products[] = [];
  private totalAmount: number = 0;
  private resetRequired: boolean = false;
  private editOrderNumber: string | null = null;
  private editMode: boolean = false;
  constructor(private http: HttpClient) {}

  addToCart(veg: Products, qty: number) {
    const safeQty = Number(qty ?? 0);
    const safeSellingPrice = Number(veg.sellingprice ?? 0);
    const safeMinQty = Number(veg.minimumOrderQuantity ?? 0);

    const existing = this.cartItems.find(item => Number(item.id) === Number(veg.id));

    if (safeQty <= 0) {
      this.cartItems = this.cartItems.filter(p => Number(p.id) !== Number(veg.id));
      this.calculateTotal();
      return;
    }

    if (existing) {
      existing.qty = safeQty;
      existing.sellingprice = safeSellingPrice;
      existing.minimumOrderQuantity = safeMinQty;
      existing.name = veg.name ?? '';
      existing.category = veg.category ?? '';
      existing.imageUrl = veg.imageUrl ?? '';
    } else {
      this.cartItems.push({
        ...veg,
        id: Number(veg.id ?? 0),
        name: veg.name ?? '',
        category: veg.category ?? '',
        sellingprice: safeSellingPrice,
        qty: safeQty,
        minimumOrderQuantity: safeMinQty,
        imageUrl: veg.imageUrl ?? ''
      });
    }

    this.calculateTotal();
  }

  private calculateTotal() {
    this.totalAmount = this.cartItems.reduce((sum, item) => {
      const qty = Number(item.qty ?? 0);
      const sellingprice = Number(item.sellingprice ?? 0);
      return sum + (sellingprice * qty);
    }, 0);
  }

  updateCart(cart: Products[]) {
    this.cartItems = (cart || []).map((item: any) => ({
      ...item,
      id: Number(item.id ?? 0),
      name: item.name ?? '',
      category: item.category ?? '',
      sellingprice: Number(item.sellingprice ?? 0),
      qty: Number(item.qty ?? 0),
      minimumOrderQuantity: Number(item.minimumOrderQuantity ?? 0),
      imageUrl: item.imageUrl ?? ''
    }));

    this.calculateTotal();
  }

  setTotal(amount: number) {
    this.totalAmount = Number(amount ?? 0);
  }

  getCart(): Products[] {
    return this.cartItems.map((item: any) => ({
      ...item,
      id: Number(item.id ?? 0),
      name: item.name ?? '',
      category: item.category ?? '',
      sellingprice: Number(item.sellingprice ?? 0),
      qty: Number(item.qty ?? 0),
      minimumOrderQuantity: Number(item.minimumOrderQuantity ?? 0),
      imageUrl: item.imageUrl ?? ''
    }));
  }

  getTotal(): number {
    return Number(this.totalAmount ?? 0);
  }

  clearCart() {
    this.cartItems = [];
    this.totalAmount = 0;
  }

  getTotalAmount(): number {
    return this.cartItems.reduce((sum, item) => {
      const qty = Number(item.qty ?? 0);
      const sellingprice = Number(item.sellingprice ?? 0);
      return sum + (sellingprice * qty);
    }, 0);
  }

  getTotalQuantity(): number {
    return this.cartItems.reduce((sum, item) => {
      return sum + Number(item.qty ?? 0);
    }, 0);
  }

  getRemainingQty(): number {
    const total = this.getTotalQuantity();
    return total >= 25 ? 0 : 25 - total;
  }

  markOrderCompleted() {
    this.resetRequired = true;
  }

  shouldReset(): boolean {
    return this.resetRequired;
  }

  clearResetFlag() {
    this.resetRequired = false;
  }

setEditOrder(orderNumber: string | null) {
  this.editOrderNumber = orderNumber;
  this.editMode = !!orderNumber;
}

getEditOrderNumber(): string | null {
  return this.editOrderNumber;
}

isEditMode(): boolean {
  return this.editMode;
}

clearEditOrder() {
  this.editOrderNumber = null;
  this.editMode = false;
}
}