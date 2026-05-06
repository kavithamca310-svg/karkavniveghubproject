import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { IonContent, IonHeader,IonRadio,IonRadioGroup,IonLabel,IonItem, IonTitle, IonToolbar ,IonButtons,IonButton, IonBackButton, ToastController } from '@ionic/angular/standalone';
import {Router} from '@angular/router';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';
import { CartService } from 'src/app/services/cartservice';
import { interval, Subscription, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { ProductService } from 'src/app/services/product.service';
import { OrderService } from 'src/app/services/order.service';
@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
  standalone: true,
  imports: [IonContent,IonRadio,IonRadioGroup,IonLabel,IonItem, IonHeader, IonTitle, IonToolbar,IonButtons,IonButton,IonBackButton, CommonModule, FormsModule,TranslateModule]
})
export class CheckoutPage implements OnInit {
totalAmount: number = 0;
orderMode: 'DELIVERY' | 'PICKUP' = 'DELIVERY';
paymentMethod: 'UPI' | 'CASH' | null = null;
cartItems: any[] = [];
orderValue = 0;
deliveryCharge = 0;
stockInvalid = false;
stockIssues: any[] = [];
orderNumber?: string = '';
editMode = false;
editOrderNumber: string | null = null;
private stockSub?: Subscription;
  constructor(private router: Router,public cartService:CartService,private toastCtrl: ToastController,private productService:ProductService,private orderService:OrderService) {
    const nav = this.router.getCurrentNavigation();
   if (nav?.extras.state) {
    this.orderMode = nav.extras.state['orderMode'] ?? 'DELIVERY';
    this.orderNumber = nav.extras.state['orderNumber'] ?? '';
    this.editMode = !!nav.extras.state['editMode'];
  } else {
    this.orderMode = history.state?.orderMode ?? 'DELIVERY';
    this.orderNumber = history.state?.orderNumber ?? '';
    this.editMode = !!history.state?.editMode;
  }
  }

  ngOnInit() {
     this.editOrderNumber = this.cartService.getEditOrderNumber();
    this.cartItems = this.cartService.getCart();
    this.totalAmount = this.cartService.getTotal();
    const totalQty = this.cartService.getTotalQuantity();
 if (this.orderMode === 'DELIVERY') {
    this.deliveryCharge = Number((totalQty * 1.5).toFixed(2));  // ₹1.5 per KG
  } else {
    this.deliveryCharge = 0;
   }  
  } 
ionViewWillEnter() {
     this.cartItems = this.cartService.getCart();
  this.totalAmount = this.getCartTotal();
  this.orderValue = this.totalAmount;

  const totalQty = this.getTotalQuantity();

  if (this.orderMode === 'DELIVERY') {
    this.deliveryCharge = Number((totalQty * 1.5).toFixed(2));
  } else {
    this.deliveryCharge = 0;
  }
    //commenting this since stock checking is not required right now
    // this.startStockValidationPolling(); 
}

ionViewDidLeave() {
  this.stockSub?.unsubscribe(); // ✅ stop
}
  get finalAmount() {
    return this.totalAmount + this.deliveryCharge;
  }
  get oderAmountValue(){
    return this.totalAmount;
  }
  get canPlaceOrder(): boolean {
    return !!this.paymentMethod; // must be selected
  }
  async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000
    });
    toast.present();
  }
async placeOrder() {

  const totalQty = this.cartService.getTotalQuantity();

  if (totalQty < 25) {
    this.showToast('Minimum order quantity is 25 KG. Please add more items.');
    return;
  }
  if (!this.paymentMethod) {
      const t = await this.toastCtrl.create({
        message: 'Please select payment method (UPI Scan or Cash)',
        duration: 2000,
        color: 'danger'
      });
      await t.present();
      return;
    }
  const cartItems = this.cartService.getCart();

 const orderItems = cartItems.map(item => ({
    productId: item.id,
    productName: item.name,
    price: item.sellingprice,
    quantity: item.qty,
    total: item.sellingprice * item.qty
  }));
   const order = {
    orderMode: this.orderMode,
    totalAmount: this.totalAmount,
    deliveryCharge: this.deliveryCharge,
    finalAmount: this.finalAmount,
    totalQuantity: totalQty,
    items: orderItems,
    orderDate: new Date().toISOString(),
    paymentMethod:this.paymentMethod,
    orderNumber:this.editOrderNumber?? undefined
  };
 this.orderService.placeOrder(order).subscribe({
    next: (response: any) => {
       const orderId = response.orderNumber;
      this.cartService.clearCart();
      this.router.navigate(['/order-success'], {
        queryParams: { orderid: orderId }
      });
    },
    error: () => {
      this.showToast('Order failed. Please try again.');
    }
  });

}
getCartTotal(): number {
  return this.cartItems.reduce((sum, item) => {
    return sum + (Number(item.sellingprice ?? 0) * Number(item.qty ?? 0));
  }, 0);
}

getTotalQuantity(): number {
  return this.cartItems.reduce((sum, item) => {
    return sum + Number(item.qty ?? 0);
  }, 0);
}
private startStockValidationPolling() {
  this.stockSub?.unsubscribe();

  this.stockSub = interval(7000) // every 7 seconds
    .pipe(
      switchMap(() => {
        const cart = this.cartService.getCart();
        if (!cart.length) return of({ valid: true, items: [] });

        const payload = cart.map(i => ({
          productId: i.id,
          requestedQty: i.qty
        }));

        return this.productService.validateCartStock(payload).pipe(
          catchError(() => of({ valid: true, items: [] })) // don’t block UI on API failure
        );
      })
    )
    .subscribe((res: any) => {
      this.stockInvalid = !res.valid;
      this.stockIssues = res.items || [];
    });
  }

}
