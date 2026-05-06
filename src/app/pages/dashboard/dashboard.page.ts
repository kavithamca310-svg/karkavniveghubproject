import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';

import { Products } from 'src/app/models/Products';
import { ProductService } from 'src/app/services/product.service';
import { LoginPage } from '../login/login.page';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule,TranslateModule]
})
export class DashboardPage implements OnInit, OnDestroy {
  searchSubject = new Subject<string>();
  private searchSub?: Subscription;

  products: Products[] = [];

  page = 0;
  totalPages = 0;
  isLoading = false;

  searchTerm: string = '';
  orderMode: string = 'delivery';
  isLoggedIn: boolean = false;

  constructor(
    private productService: ProductService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.searchSub = this.searchSubject
      .pipe(debounceTime(400))
      .subscribe(value => {
        this.searchTerm = value ?? '';
        this.loadProducts(true);
      });

    this.loadProducts(true);
  }

  ngOnDestroy() {
    this.searchSub?.unsubscribe();
  }

  loadProducts(reset: boolean = false, event?: any) {
    if (this.isLoading) {
      if (event) {
        event.target.complete();
      }
      return;
    }

    this.isLoading = true;

    if (reset) {
      this.page = 0;
      this.products = [];
    }

    const filters: any = {};

    if (this.searchTerm && this.searchTerm.trim() !== '') {
      filters.name = this.searchTerm.trim();
    }

    this.productService.getProducts(this.page, 10, filters).subscribe({
      next: (response) => {
        const newProducts: Products[] = (response.content || []).map((p: any) => ({
          id: Number(p.id ?? 0),
          name: p.name ?? '',
          category: p.category ?? '',
          sellingprice: Number(p.sellingprice ?? p.price ?? 0),
          qty: Number(p.qty ?? 0),
          minimumOrderQuantity: Number(p.minimumOrderQuantity ?? 0),
          imageUrl: p.imageUrl ?? ''
        })) as Products[];

        this.totalPages = Number(response.totalPages ?? 0);
        this.products = reset ? newProducts : [...this.products, ...newProducts];
        this.isLoading = false;

        if (event) {
          event.target.complete();
          if (this.page + 1 >= this.totalPages) {
            event.target.disabled = true;
          }
        }
      },
      error: (err) => {
        console.error('Error loading products', err);
        this.isLoading = false;
        if (event) {
          event.target.complete();
        }
      }
    });
  }

  loadMore(event: any) {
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
    this.loadProducts(false, event);
  }

  onSearchChange(event: any) {
    this.searchSubject.next(event?.target?.value ?? '');
  }

  increase(item: Products) {
    const currentQty = Number(item.qty ?? 0);
    const minQty = Number(item.minimumOrderQuantity ?? 0);

    if (currentQty === 0) {
      item.qty = minQty;
    } else {
      item.qty = currentQty + minQty;
    }
  }

  decrease(item: Products) {
    const currentQty = Number(item.qty ?? 0);
    const minQty = Number(item.minimumOrderQuantity ?? 0);

    item.qty = currentQty - minQty;

    if (item.qty <= 0) {
      item.qty = 0;
    }
  }

  getTotal(item: Products): number {
    const qty = Number(item.qty ?? 0);
    const price = Number(item.sellingprice ?? 0);
    return qty * price;
  }

  async openLogin() {
    console.log("login hit");
    const modal = await this.modalCtrl.create({
      component: LoginPage,
      breakpoints: [0, 0.5],
      initialBreakpoint: 0.5
    });

    await modal.present();

    const { data } = await modal.onDidDismiss();
    if (data?.success) {
      this.isLoggedIn = true;
      localStorage.setItem('loggedIn', 'true');
    }
  }
}