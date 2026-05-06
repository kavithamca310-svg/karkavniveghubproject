import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule,FormBuilder,Validators } from '@angular/forms';
import { CustomerService } from 'src/app/services/customer.service';
import { Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import {jwtDecode} from 'jwt-decode';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-customer-profile',
  templateUrl: './customer-profile.page.html',
  styleUrls: ['./customer-profile.page.scss'],
  standalone: true,
  imports: [IonicModule,CommonModule, ReactiveFormsModule,TranslateModule]
})
export class CustomerProfilePage implements OnInit {

   profileForm = this.fb.group({
    customerName: ['', Validators.required],
    mobileNumber: [{ value: '', disabled: true }],
    shopName: ['', Validators.required],
    address: ['', Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private router: Router,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController
  ) {}

  ngOnInit() {
   const token = localStorage.getItem('accessToken');
  const decoded: any = jwtDecode(token!);

  const mobile = decoded.sub;

  this.profileForm.patchValue({
    mobileNumber: mobile
  });
  }
  


  async submitProfile() {

    if (this.profileForm.invalid) {
      this.showToast('Please fill all fields');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Submitting...'
    });
    await loading.present();

    const payload = {     
      customerName: this.profileForm.get('customerName')?.value,
      shopName: this.profileForm.get('shopName')?.value,
      address: this.profileForm.get('address')?.value
    };

    this.customerService.createProfile(payload).subscribe({
      next: async () => {
        await loading.dismiss();
        this.showToast('Profile submitted');
        this.router.navigate(['/waiting-approval']);
      },
      error: async () => {
        await loading.dismiss();
        this.showToast('Something went wrong');
      }
    });
  }

  async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000
    });
    toast.present();
  }

}
