import { Component, OnInit, ViewChildren, QueryList, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonicModule,
  ModalController,
  ToastController,
  AlertController
} from '@ionic/angular';

import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { close } from 'ionicons/icons';

import {
  TranslateModule,
  TranslateService
} from '@ngx-translate/core';

import { AuthService } from 'src/app/services/auth.service';
import { StorageService } from 'src/app/services/storage-service';

type LoginStep = 'mobile' | 'create-mpin' | 'login-mpin' | 'waiting-approval';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    TranslateModule
  ]
})
export class LoginPage implements OnInit {

  mobile = '';
  loading = false;
  step: LoginStep = 'mobile';
  profileStatus = '';

  mpinArray: string[] = ['', '', '', ''];
  confirmMpinArray: string[] = ['', '', '', ''];

  @ViewChildren('mpinInput') mpinInputs!: QueryList<ElementRef>;
  @ViewChildren('confirmMpinInput') confirmMpinInputs!: QueryList<ElementRef>;

  constructor(
    private router: Router,
    private modalCtrl: ModalController,
    private toastCtrl: ToastController,
    private authService: AuthService,
    private storageService: StorageService,
    private alertController: AlertController,
    private translate: TranslateService
  ) {
    addIcons({ close });

    this.translate.addLangs(['en', 'ta', 'hi', 'te']);
    this.translate.setDefaultLang('en');
  }

  ngOnInit(): void {}

  get mpin(): string {
    return this.mpinArray.join('');
  }

  get confirmMpin(): string {
    return this.confirmMpinArray.join('');
  }

  async continueWithMobile(): Promise<void> {
    const cleanMobile = this.mobile.replace(/\D/g, '');

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      await this.showToast('Enter valid 10 digit mobile number');
      return;
    }

    this.mobile = cleanMobile;
    this.loading = true;

    try {
      const res: any = await this.authService.checkUser({
        mobile: this.mobile
      });

      this.profileStatus = res?.profileStatus || '';

      if (!res?.exists || !res?.mpinSet) {
        this.step = 'create-mpin';
        this.resetMpinArrays();
        setTimeout(() => this.focusMpinInput(0), 150);
        return;
      }

      if (res?.profileStatus === 'PENDING_APPROVAL') {
        this.step = 'waiting-approval';
        await this.showToast('Your account is waiting for approval');
        return;
      }

      this.step = 'login-mpin';
      this.resetMpinArrays();
      setTimeout(() => this.focusMpinInput(0), 150);

    } catch (error: any) {

      await this.showToast(
        error?.error?.message ||
        error?.message ||
        'Failed to continue'
      );

    } finally {
      this.loading = false;
    }
  }

  async registerMpin(): Promise<void> {

    if (!/^\d{4}$/.test(this.mpin)) {
      await this.showToast('MPIN must be exactly 4 digits');
      return;
    }

    if (this.mpin !== this.confirmMpin) {
      await this.showToast('MPIN and Confirm MPIN do not match');
      return;
    }

    this.loading = true;

    try {

      const res: any = await this.authService.registerMpin({
        mobile: this.mobile,
        mpin: this.mpin
      });

      if (res?.profileStatus === 'PENDING_APPROVAL') {
        this.step = 'waiting-approval';
        await this.showToast('Your account is waiting for approval');
        return;
      }

      this.step = 'login-mpin';

      await this.showToast(
        'MPIN created successfully. You can login now.'
      );

    } catch (error: any) {

      await this.showToast(
        error?.error?.message ||
        error?.message ||
        'Failed to create MPIN'
      );

    } finally {
      this.loading = false;
    }
  }

  async loginWithMpin(): Promise<void> {

    if (this.loading) return;

    if (!/^\d{4}$/.test(this.mpin)) {
      await this.showToast('Enter valid 4 digit MPIN');
      return;
    }

    this.loading = true;

    try {

      const res: any = await this.authService.loginWithMpin({
        mobile: this.mobile,
        mpin: this.mpin
      });

      await this.storageService.set('accessToken', res.accessToken);
      await this.storageService.set('refreshToken', res.refreshToken);
      await this.storageService.set('loggedIn', 'true');
      await this.storageService.set('profileStatus', res.profileStatus);
      await this.storageService.set('role', res.role);
      await this.storageService.set('mobileNo', this.mobile);
      await this.storageService.set('customerName', res.customerName ?? '');
      await this.storageService.set('shopName', res.shopName ?? '');
      await this.storageService.set('sessionId', res.sessionId);

      await this.showToast('Login successful');

      await this.modalCtrl.dismiss({
        success: true,
        profileStatus: res.profileStatus
      });

      if (res.profileStatus === 'NOT_COMPLETED') {
        await this.router.navigate(['/customer-profile']);

      } else if (res.profileStatus === 'PENDING_APPROVAL') {
        await this.router.navigate(['/waiting-approval']);

      } else {
        await this.handleLanguageAndNavigate();
      }

    } catch (error: any) {

      this.resetMpinArrays();

      setTimeout(() => this.focusMpinInput(0), 100);

      await this.showToast(
        error?.error?.message ||
        error?.error ||
        error?.message ||
        'Login failed'
      );

    } finally {
      this.loading = false;
    }
  }

  /**
   * Language selection after successful login
   */
  async handleLanguageAndNavigate(): Promise<void> {

    const savedLanguage = localStorage.getItem('language');

    if (savedLanguage) {
      this.translate.use(savedLanguage);
      await this.router.navigate(['/home']);
      return;
    }

    const alert = await this.alertController.create({
      header: 'Select Language',
      backdropDismiss: false,
      inputs: [
        {
          type: 'radio',
          label: 'English',
          value: 'en',
          checked: true
        },
        {
          type: 'radio',
          label: 'தமிழ்',
          value: 'ta'
        },
        {
          type: 'radio',
          label: 'हिंदी',
          value: 'hi'
        },
        {
          type: 'radio',
          label: 'తెలుగు',
          value: 'te'
        }
      ],
      buttons: [
        {
          text: 'Continue',
          handler: async (selectedLang) => {
            localStorage.setItem('language', selectedLang);
            this.translate.use(selectedLang);
            await this.router.navigate(['/home']);
          }
        }
      ]
    });

    await alert.present();
  }

  onMobileInput(event: any): void {
    this.mobile = (event.target.value || '')
      .replace(/\D/g, '')
      .slice(0, 10);

    event.target.value = this.mobile;
  }

  async onMpinInput(
    event: any,
    index: number,
    type: 'mpin' | 'confirm',
    nextInput?: HTMLInputElement | null
  ): Promise<void> {

    let value = (event.target.value || '').replace(/\D/g, '');
    value = value.slice(-1);
    event.target.value = value;

    const targetArray =
      type === 'mpin'
        ? this.mpinArray
        : this.confirmMpinArray;

    targetArray[index] = value;

    if (value && nextInput) {
      nextInput.focus();
    }

    const joined = targetArray.join('');

    if (
      type === 'mpin' &&
      this.step === 'login-mpin' &&
      joined.length === 4 &&
      !targetArray.includes('')
    ) {
      await this.loginWithMpin();
    }
  }

  onMpinKeyDown(
    event: KeyboardEvent,
    index: number,
    type: 'mpin' | 'confirm',
    prevInput?: HTMLInputElement | null
  ): void {

    const targetArray =
      type === 'mpin'
        ? this.mpinArray
        : this.confirmMpinArray;

    const input = event.target as HTMLInputElement;

    if (event.key === 'Backspace') {

      if (input.value) {
        input.value = '';
        targetArray[index] = '';
        return;
      }

      targetArray[index] = '';

      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  async onConfirmMpinComplete(): Promise<void> {
    if (this.confirmMpinArray.every(x => x !== '')) {
      await this.registerMpin();
    }
  }

  backToMobile(): void {
    this.step = 'mobile';
    this.resetMpinArrays();
  }

  close(): void {
    this.modalCtrl.dismiss();
  }

  private resetMpinArrays(): void {
    this.mpinArray = ['', '', '', ''];
    this.confirmMpinArray = ['', '', '', ''];
  }

  private focusMpinInput(index: number): void {
    const inputs = this.mpinInputs?.toArray();
    inputs?.[index]?.nativeElement?.focus();
  }

  async showToast(message: string): Promise<void> {

    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      position: 'bottom'
    });

    await toast.present();
  }
}