import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from 'src/app/services/cartservice';
import { Router } from '@angular/router';
import { Products } from 'src/app/models/Products';
import { IonicModule, ToastController } from '@ionic/angular';
import { ProductService } from 'src/app/services/product.service';
import { OrderService } from 'src/app/services/order.service';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule,TranslateModule]
})
export class CartPage implements OnInit{
 cartItems: Products[] = [];
 orderMode: string = 'DELIVERY';
 editorderNumber: string='';
constructor(private router: Router,private cartService:CartService,private productService:ProductService,private toastCtrl: ToastController,private orderService:OrderService) {
   const nav = this.router.getCurrentNavigation();
  if (nav?.extras.state) {
    this.orderMode = nav.extras.state['orderMode'];
    this.editorderNumber=nav.extras.state['editOrderId'];
  }
}

 ngOnInit() {
  this.loadCart()
  }
loadCart() {
  if(this.editorderNumber){
  this.loadOrderToCart(this.editorderNumber);
  }else{
    this.cartItems = this.cartService.getCart();
  }
  }

  increase(item: any) {
    if ((item.qty ?? 0) === 0) {
      item.qty = item.minimumOrderQuantity;
    } else {
      item.qty! += item.minimumOrderQuantity;
    }
    this.cartService.updateCart(this.cartItems);
  }

  async decrease(item: any) {   
     const index = this.cartItems.findIndex(i => i.id === item.id);

  if (index > -1) {
    this.cartItems[index].qty -= this.cartItems[index].minimumOrderQuantity;

    if (this.cartItems[index].qty <= 0) {
      const removedItemName = this.cartItems[index].name;

      // remove item
      this.cartItems.splice(index, 1);

      // show toast
      const toast = await this.toastCtrl.create({
        message: `${removedItemName} removed from cart`,
        duration: 1500,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
    }
  }

      this.cartService.updateCart(this.cartItems);
  }
  getTotal(): number {
  return this.cartItems.reduce(
    (sum, item) => sum + (item.sellingprice * item.qty),
    0
  );
}
addMoreItems(){
  this.router.navigate(['/products'], {
    state: { skipPendingModal: true }});
}
async viewSummary() {
 
  if(this.editorderNumber){
  this.loadOrderToCart(this.editorderNumber);
  }else{
   this.cartItems = this.cartService.getCart();
  }
  const payload =this.cartItems.map(i => ({
    productId: i.id,
    requestedQty: i.qty
  }));

  this.productService.validateCartStock(payload).subscribe({
    next: async (res) => {
      if (!res.allAvailable) {
        const msg = res.results
          .map((x: any) => `Product ${x.productName}: need ${x.requestedQty}, available ${x.availableQty}`)
          .join('\n');

        const toast = await this.toastCtrl.create({
          message: `Stock not available:\n${msg}`,
          duration: 3500,
          color: 'danger'
        });
        toast.present();
        return; 
      }
  this.cartService.setTotal(this.getTotal());
  this.router.navigate(['/checkout'], {
    state: {
      orderMode: this.orderMode
    }
  });
    },
    error: async () => {
      const toast = await this.toastCtrl.create({
        message: 'Unable to validate stock. Try again.',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  });  
}
private loadOrderToCart(orderId: string) {
  this.orderService.getOrderByOrderNumber(orderId).subscribe({
    next: (order: any) => {
      this.orderMode = order.orderMode || 'DELIVERY';
      const items: Products[] = (order.items || []).map((it: any) => ({
        id: Number(it.productId ?? 0),
        name: it.productName ?? '',
        sellingprice: Number(it.price ?? 0),
        qty: Number(it.quantity ?? 0),
        minimumOrderQuantity: Number(it.minimumOrderQuantity ?? 1),
        imageUrl: it.imageUrl ?? 'assets/no_image.png'
      } as Products));

      console.log('MAPPED ITEMS:', items);

      this.cartItems = items;
      this.cartService.updateCart(this.cartItems);
    },
    error: async () => {
      const t = await this.toastCtrl.create({
        message: 'Unable to load order for edit.',
        duration: 2000,
        color: 'danger'
      });
      await t.present();
    }
  });
}

}
