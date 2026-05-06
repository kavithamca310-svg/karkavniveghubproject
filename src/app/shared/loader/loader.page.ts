import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Loaderservice } from 'src/app/services/loaderservice';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <div class="loader-overlay" *ngIf="(loader.loading$ | async)">
      <div class="loader-card">
        <ion-spinner name="crescent"></ion-spinner>
        <div class="loader-text">{{ (loader.message$ | async) }}</div>
      </div>
    </div>
  `,
  styles: [`
    .loader-overlay{
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.25);
      display:flex;
      align-items:center;
      justify-content:center;
      z-index: 999999; /* IMPORTANT */
    }
    .loader-card{
      background:#fff;
      padding:18px 20px;
      border-radius:22px;
      min-width: 160px;
      display:flex;
      flex-direction:column;
      align-items:center;
      gap:10px;
      box-shadow: 0 12px 35px rgba(0,0,0,0.25);
    }
    .loader-text{
      font-size:14px;
      font-weight:600;
    }
  `]
})
export class LoaderComponent {
  constructor(public loader: Loaderservice) {}
}