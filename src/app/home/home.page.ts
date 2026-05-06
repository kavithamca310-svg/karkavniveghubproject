import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule,TranslateModule],
})
export class HomePage implements OnInit {
  customerShopName = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.customerShopName = localStorage.getItem('shopName') || '';
    console.log('customerName from localStorage:', this.customerShopName);
  }

  goToProducts() {
    this.router.navigate(['/products']);
  }
}