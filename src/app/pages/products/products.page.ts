import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationStart } from '@angular/router';
import { IonicModule, AlertController } from '@ionic/angular';
import { Subject, Subscription, filter } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';

import { Products } from 'src/app/models/Products';
import { CartService } from 'src/app/services/cartservice';
import { ProductService } from 'src/app/services/product.service';
import { StockValidationItemResult } from 'src/app/models/stock-validation-item-result';
import { OrderService } from 'src/app/services/order.service';

type PendingOrder = {
  orderNumber: string;
  status: string;
  deliveryDate: string;
};

@Component({
  selector: 'app-products',
  templateUrl: './products.page.html',
  styleUrls: ['./products.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule,TranslateModule]
})
export class ProductsPage implements OnInit {
  searchSubject = new Subject<string>();

  products: Products[] = [];
  selectedOrderMode: string = 'DELIVERY';

  page = 0;
  totalPages = 0;
  isLoading = false;

  hasActiveOrder: boolean = false;
  activeOrderId?: number;

  searchTerm: string = '';
  orderNumber: string = '';

  private stockSub?: Subscription;
  stockMap: Record<number, StockValidationItemResult | null> = {};

  pendingModalOpen = false;
  pendingOrder: PendingOrder | null = null;
  skipPendingModal = false;
 editOrderNumber: string | null = null;
  categories = [
    { id: 'all',key: 'ALL', name: 'All', image: 'assets/all_veg.png' },
    { id: 'premium',key: 'PREMIUM', name: 'Premium', image: 'assets/premium.png' },
    { id: 'onitomopoto',key: 'ONION_TOMATO_POTATO', name: 'Onion,Tomato,Potato', image: 'assets/onion_tomato_potato.png' },
    { id: 'fruits',key: 'FRUITS', name: 'Fruits', image: 'assets/fruits_only.jpg' },
    { id: 'gingarcoc', key: 'GINGER_GARLIC_COCONUT', name: 'Ginger,Garlic,Coconut', image: 'assets/ginger_garlic_coconut.jpg' },
    { id: 'leafyveg', key: 'LEAFY_VEGETABLES',name: 'Leafy Vegitables', image: 'assets/leafy_veg.jpg' }
  ];

  selectedCategory: string = 'all';

  constructor(
    private productService: ProductService,
    private router: Router,
    private cartService: CartService,
    private orderService: OrderService,
    private alertCtrl: AlertController,
    private translate: TranslateService
  ) {
    this.router.events
      .pipe(filter(e => e instanceof NavigationStart))
      .subscribe(() => {
        this.pendingModalOpen = false;
      });

    const nav = this.router.getCurrentNavigation();
    this.skipPendingModal =
      nav?.extras?.state?.['skipPendingModal'] || history.state?.skipPendingModal || false;
  }

  ngOnInit() {
    this.searchSubject
      .pipe(debounceTime(400))
      .subscribe(value => {
        this.searchTerm = value ?? '';
        this.page = 0;
        this.products = [];
        this.totalPages = 0;
        this.loadProducts(true);
        this.checkActiveOrder();
      });
  }

  ionViewWillEnter() {
    this.skipPendingModal = history.state?.skipPendingModal || false;

    this.loadProducts(true);
    this.checkActiveOrder();
    //commenting this since no cart validation required now 
   // this.validateStockForCart();
  }

  ionViewWillLeave() {
    this.stockSub?.unsubscribe();
  }

  private buildFilters(): any {
    const filters: any = {};

    if (this.searchTerm && this.searchTerm.trim() !== '') {
      filters.name = this.searchTerm.trim();
    }

    if (this.selectedCategory !== 'all') {
      if (this.selectedCategory === 'premium') {
        filters.name = 'premium';
      } else if (this.selectedCategory === 'onitomopoto') {
        delete filters.name;
        filters.names = ['onion', 'tomato', 'potato'];
      } else if (this.selectedCategory === 'gingarcoc') {
        delete filters.name;
        filters.names = ['ginger', 'garlic', 'coconut'];
      } else {
        filters.category = this.selectedCategory;
      }
    }

    return filters;
  }

  private syncCartQtyToProducts() {
    const cart = this.cartService.getCart();

    this.products.forEach(product => {
      const existing = cart.find((c: any) => Number(c.id) === Number(product.id));
      product.qty = Number(existing?.qty ?? 0);
    });
  }

  loadProducts(reset: boolean = false) {
    if (this.isLoading) return;

    this.isLoading = true;

    const filters = this.buildFilters();

    if (reset) {
      this.products = [];
    }

    this.productService.getProducts(0, 1000, filters).subscribe({
      next: (response) => {
        const cart = this.cartService.getCart();

        const newProducts: Products[] = (response.content || []).map((p: any) => {
          const existing = cart.find((c: any) => Number(c.id) === Number(p.id));

          return {
            id: Number(p.id ?? 0),
            name: p.name ?? '',
            category: p.category ?? '',
            sellingprice: Number(p.sellingprice ?? p.price ?? 0),
            qty: Number(existing?.qty ?? p.qty ?? 0),
            minimumOrderQuantity: Number(p.minimumOrderQuantity ?? 0),
            imageUrl: p.imageUrl ?? ''
          } as Products;
        });

        if (this.cartService.shouldReset()) {
          newProducts.forEach(p => (p.qty = 0));
          this.cartService.clearResetFlag();
          this.cartService.clearCart();
        }

        this.totalPages = Number(response.totalPages ?? 0);
        this.products = [...this.products, ...newProducts];
        this.syncCartQtyToProducts();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading products', err);
        this.isLoading = false;
      }
    });
  }

  loadMoreProducts(event: any) {
    if (this.isLoading) {
      event.target.complete();
      return;
    }

    if (this.page + 1 >= this.totalPages) {
      event.target.disabled = true;
      event.target.complete();
      return;
    }

    this.page++;
    this.isLoading = true;

    const filters = this.buildFilters();

    this.productService.getProducts(this.page, 10, filters).subscribe({
      next: (response) => {
        const cart = this.cartService.getCart();

        const newProducts: Products[] = (response.content || []).map((p: any) => {
          const existing = cart.find((c: any) => Number(c.id) === Number(p.id));

          return {
            id: Number(p.id ?? 0),
            name: p.name ?? '',
            category: p.category ?? '',
            sellingprice: Number(p.sellingprice ?? p.price ?? 0),
            qty: Number(existing?.qty ?? p.qty ?? 0),
            minimumOrderQuantity: Number(p.minimumOrderQuantity ?? 0),
            imageUrl: p.imageUrl ?? ''
          } as Products;
        });

        this.products = [...this.products, ...newProducts];
        this.syncCartQtyToProducts();
        this.totalPages = Number(response.totalPages ?? 0);
        this.isLoading = false;

        event.target.complete();

        if (this.page + 1 >= this.totalPages) {
          event.target.disabled = true;
        }
      },
      error: (err) => {
        console.error('Error loading more products', err);
        this.isLoading = false;
        event.target.complete();
      }
    });
  }

  async checkActiveOrder() {
    const retailerMobile = localStorage.getItem('mobileNo');

    if (!retailerMobile) {
      this.hasActiveOrder = false;
      this.pendingModalOpen = false;
      return;
    }

    this.orderService.getActiveOrder(retailerMobile).subscribe({
      next: async (res) => {
        this.hasActiveOrder = !!res?.hasActiveOrder;
        this.activeOrderId = res?.orderId;

        if (!res?.hasActiveOrder) {
          this.pendingModalOpen = false;
          return;
        }
    if (res?.hasActiveOrder && res?.orderNumber) {
       this.editOrderNumber = String(res.orderNumber);
       this.cartService.setEditOrder(this.editOrderNumber);
      }
        if (res?.status === 'DELIVERED') {
          this.hasActiveOrder = false;
          this.pendingModalOpen = false;
          return;
        }

        this.pendingOrder = {
          orderNumber: String(res.orderNumber ?? res.orderId ?? ''),
          status: res.status ?? 'CREATED',
          deliveryDate: res.deliveryDate ?? res.orderedDate ?? new Date().toISOString()
        };

        this.orderNumber = String(res.orderNumber ?? res.orderId ?? '');

        if (this.skipPendingModal) {
          this.pendingModalOpen = false;
          return;
        }

        this.pendingModalOpen = true;
      },
      error: (err) => {
        console.error('Active order check failed', err);
      }
    });
  }

  closePendingModal() {
    this.pendingModalOpen = false;
  }

  increase(item: Products) {
    const currentQty = Number(item.qty ?? 0);
    const minQty = Number(item.minimumOrderQuantity ?? 0);

    if (currentQty === 0) {
      item.qty = minQty;
    } else {
      item.qty = currentQty + minQty;
    }

    item.sellingprice = Number((item as any).sellingprice ?? (item as any).price ?? 0);

    this.cartService.addToCart(item, Number(item.qty ?? 0));
    this.syncCartQtyToProducts();
    this.validateStockForCart();
  }

  decrease(item: Products) {
    const currentQty = Number(item.qty ?? 0);
    const minQty = Number(item.minimumOrderQuantity ?? 0);

    item.qty = currentQty - minQty;

    if (item.qty <= 0) {
      item.qty = 0;
    }

    item.sellingprice = Number((item as any).sellingprice ?? (item as any).price ?? 0);

    this.cartService.addToCart(item, Number(item.qty ?? 0));
    this.syncCartQtyToProducts();
    this.validateStockForCart();
  }

  getTotal(item: Products): number {
    const qty = Number(item.qty ?? 0);
    const price = Number((item as any).sellingprice ?? (item as any).price ?? 0);
    return qty * price;
  }

  getCartTotal(): number {
    return this.cartService.getCart().reduce((sum: number, item: any) => {
      const qty = Number(item.qty ?? 0);
      const price = Number(item.sellingprice ?? item.price ?? 0);
      return sum + (qty * price);
    }, 0);
  }

  getItemCount(): number {
    return this.cartService.getCart().filter((item: any) => Number(item.qty ?? 0) > 0).length;
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  selectCategory(catId: string) {
    this.selectedCategory = catId;
    this.page = 0;
    this.products = [];
    this.totalPages = 0;
    this.loadProducts(true);
  }

  goToCart() {
    this.router.navigate(['/cart'], {
      state: {
        orderMode: this.selectedOrderMode
      }
    });
  }

  onSearchChange(event: any) {
    this.searchSubject.next(event?.target?.value ?? '');
  }

  private validateStockForCart() {
    const cart = this.cartService.getCart();

    if (!cart || cart.length === 0) {
      this.stockMap = {};
      return;
    }

    const payload = cart.map((c: any) => ({
      productId: Number(c.id),
      requestedQty: Number(c.qty ?? 0)
    }));

    this.productService.validateCartStock(payload).subscribe({
      next: (res) => {
        const map: Record<number, StockValidationItemResult> = {};
        res.results.forEach((r: StockValidationItemResult) => {
          map[r.productId] = r;
        });
        this.stockMap = map;
      },
      error: (err) => {
        console.error('Stock validation failed', err);
      }
    });
  }

  getStockErrorText(productId: number): string | null {
    const r = this.stockMap[productId];
    if (!r) return null;
    if (r.status === 'OK') return null;

    if (r.status === 'OUT_OF_STOCK') return 'Out of stock';
    if (r.status === 'NOT_FOUND') return 'Product not available';
    if (r.status === 'INSUFFICIENT') {
      return `Only ${r.availableQty} KG available (short ${r.shortageQty} KG)`;
    }

    return r.message || 'Stock not available';
  }

  isOutOrInsufficient(productId: number): boolean {
    const r = this.stockMap[productId];
    return !!r && r.status !== 'OK';
  }

  viewOrder() {
    this.pendingModalOpen = false;
    setTimeout(() => {
      this.router.navigate(['/my-orders']);
    }, 200);
  }

  editOrder() {
    this.pendingModalOpen = false;
    setTimeout(() => {
      this.router.navigate(['/cart'], {
        state: {
          orderMode: this.selectedOrderMode,
          editOrderId: this.orderNumber
        }
      });
    }, 200);
  }
}