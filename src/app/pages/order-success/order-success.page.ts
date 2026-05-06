import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute,Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { CartService } from 'src/app/services/cartservice';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-order-success',
  templateUrl: './order-success.page.html',
  styleUrls: ['./order-success.page.scss'],
  standalone: true,
 imports: [IonicModule, CommonModule, FormsModule,TranslateModule]
})
export class OrderSuccessPage implements OnInit {

    constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastController: ToastController,
    private cartService:CartService
  ) {}

 orderId: any;



  ngOnInit() {
    this.orderId = this.route.snapshot.queryParamMap.get('orderid');
  }

  goHome() {
this.cartService.clearCart();
this.cartService.markOrderCompleted();
this.router.navigate(['/home']);
  }

  goToOrders() {
    this.router.navigate(['/my-orders']);
  }

  async payOnline() {

    const toast = await this.toastController.create({
      message: 'Online payment will be serviced later.',
      duration: 2500,
      position: 'bottom',
      color: 'warning'
    });

    await toast.present();
  }
}
