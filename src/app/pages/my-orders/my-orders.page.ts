import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { OrderService } from 'src/app/services/order.service';
import { Order } from 'src/app/models/order';
import { IonicModule } from '@ionic/angular';
import { Browser } from '@capacitor/browser';
import { environment } from 'src/environments/environment.prod';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-my-orders',
  templateUrl: './my-orders.page.html',
  styleUrls: ['./my-orders.page.scss'],
  standalone: true,
  imports: [IonicModule,CommonModule, FormsModule,TranslateModule]
})
export class MyOrdersPage implements OnInit {
  private baseUrl=`${environment.apiUrl}/api/orders`
  page = 0;
  isLoading = false;
   orders: Order[] = [];
  constructor(private router: Router,private orderService: OrderService) { }
  ngOnInit() {
   this.loadOrders();    
  }
   loadOrders() {
    this.orderService.getOrders().subscribe({
      next: (response) => {
        this.orders = response.content || [];
         this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load orders', err);
        this.isLoading = false;
      }
    });
   }
 viewDetailedOrder(order: Order) {
   if (!order.orderNumber) return;
     this.router.navigate(['/order-details', order.orderNumber], {
    state: {
      orderedDate: order.orderedDate,
      deliveryDate: order.deliveryDate,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
      totalAmount: order.totalAmount,
      deliveryCharge:order.deliveryCharge
    }
  });
  }
  /*printInvoice(order: Order) {
    if (!order.orderNumber) return;
  this.orderService.getInvoicePdf(order.orderNumber).subscribe({
    next: (data: Blob) => {
       const file = new Blob([data], { type: 'application/pdf' });
       const fileURL = URL.createObjectURL(file);
      window.open(fileURL, '_blank');
    },
    error: (error) => {
      console.error('Error opening invoice', error);
    }
  });
}*/

async printInvoice(order: Order) {
 if (!order.orderNumber) return;
  const url = `${this.baseUrl}/${order.orderNumber}/invoice`;

  await Browser.open({
    url: url
  });

}
  formatAmount(value?: number): string {
    return Number(value || 0).toFixed(2);
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }

  getDeliveryDate(orderDate?: string): string {
    if (!orderDate) return '';

    const date = new Date(orderDate);
    if (isNaN(date.getTime())) return '';

    date.setDate(date.getDate() + 1);

    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }

  getDeliveryTime(): string {
    return '06:00 AM-10:00 AM';
  }
  getTotalAmount(order:Order){
    return order.totalAmount+order.deliveryCharge;
  }
}
