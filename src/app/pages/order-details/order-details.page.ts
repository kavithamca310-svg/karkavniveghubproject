import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderService } from 'src/app/services/order.service';
import { Order } from 'src/app/models/order';
import { IonicModule } from '@ionic/angular';
import { Products } from 'src/app/models/Products';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-order-details',
  templateUrl: './order-details.page.html',
  styleUrls: ['./order-details.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule,TranslateModule]
})
export class OrderDetailsPage implements OnInit {
  orderNumber!: string;
  order: any = null;
  items: Products[] = [];
  isLoading = false;

  orderedDate = '';
  deliveryDate = '';
  paymentMethod = '';
  paymentStatus = '';
  status = '';
  totalAmount = 0;
  orderMode = '';
  deliveryCharge =0;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private orderService: OrderService
  ) {}

  ngOnInit() {
    const orderNumber = this.route.snapshot.paramMap.get('orderNumber');

    console.log('Route orderNumber:', orderNumber);

    if (!orderNumber) {
      this.router.navigate(['/my-orders']);
      return;
    }

    this.orderNumber = orderNumber;

    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as any;

    if (state) {
      this.orderedDate = state.orderedDate || '';
      this.deliveryDate = state.deliveryDate || '';
      this.paymentMethod = state.paymentMethod || '';
      this.paymentStatus = state.paymentStatus || '';
      this.status = state.status || '';
      this.totalAmount = Number(state.totalAmount || 0);
      this.deliveryCharge= Number(state.deliveryCharge || 0)
    } else {
      const historyState = history.state;
      this.orderedDate = historyState?.orderedDate || '';
      this.deliveryDate = historyState?.deliveryDate || '';
      this.paymentMethod = historyState?.paymentMethod || '';
      this.paymentStatus = historyState?.paymentStatus || '';
      this.status = historyState?.status || '';
      this.totalAmount = Number(historyState?.totalAmount || 0);
      this.deliveryCharge= Number(state.deliveryCharge || 0)
    }

    this.loadOrderDetails();
  }

  loadOrderDetails() {
    this.isLoading = true;

    console.log('Calling API with orderNumber:', this.orderNumber);

    this.orderService.getOrderByOrderNumber(this.orderNumber).subscribe({
      next: (order: any) => {
        console.log('Order details response:', order);

        this.order = order;
        this.orderNumber = order?.orderNumber ?? '';
        this.orderMode = order?.orderMode ?? '';

        this.items = (order?.items || []).map((it: any) => ({
          id: Number(it.productId ?? 0),
          name: it.productName ?? '',
          sellingprice: Number(it.price ?? 0),
          qty: Number(it.quantity ?? 0),
          minimumOrderQuantity: Number(it.minimumOrderQuantity ?? 1),
          imageUrl: it.imageUrl ?? 'assets/no_image.png',
          subTotal: Number(it.subTotal ?? 0)
        } as Products));

        console.log('Mapped items:', this.items);

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load order details', error);
        this.isLoading = false;
        this.router.navigate(['/my-orders']);
      }
    });
  }

  goBack() {
    this.router.navigate(['/my-orders']);
  }

  formatAmount(value?: number): string {
    return Number(value || 0).toFixed(2);
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getTotalQuantity(): number {
    return this.items.reduce((sum, item: any) => sum + Number(item.qty || 0), 0);
  }

  getItemQuantity(quantity?: number): string {
    return `${Number(quantity || 0).toFixed(1)} Kg`;
  }

  getItemRateText(quantity?: number, price?: number): string {
    return `${Number(quantity || 0).toFixed(1)} * ₹${Number(price || 0).toFixed(2)}`;
  }

  trackByProduct(index: number, item: Products): number {
    return item.id;
  }
}