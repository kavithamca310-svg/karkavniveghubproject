import { Component , OnInit} from '@angular/core';
import { Router } from '@angular/router';
import { MenuController,Platform ,AlertController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons'; // Required for icons in standalone
import { LoaderComponent } from './shared/loader/loader.page';
import { StorageService } from './services/storage-service';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { App } from '@capacitor/app';

import { 
  homeOutline, 
  bagOutline, 
  personOutline, 
  walletOutline, 
  logOutOutline 
} from 'ionicons/icons'; // Import specific icons
import { CommonModule } from '@angular/common';
import {
  TranslateModule,
  TranslateService
} from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [
 IonicModule,LoaderComponent,CommonModule,TranslateModule
  ], // Register them here
})
export class AppComponent implements OnInit{
  customerShopName='';
  loggedIn = false;
  constructor(private router: Router,
  private menu: MenuController,private storageService: StorageService, private http: HttpClient,private platform: Platform,
  private alertController: AlertController,
  private translate: TranslateService) {
    // Register icons so they can be used in the template
    addIcons({ homeOutline, bagOutline, personOutline, walletOutline, logOutOutline });
     this.initApp();
     this.checkLogin();
     this.handleBackButton();
  }
   async initApp() {
   // restore tokens from Preferences → localStorage
    await this.storageService.loadTokensToLocalStorage();
    console.log("Stored access token on startup::", localStorage.getItem('accessToken'));
    console.log('Stored refresh token on startup:', localStorage.getItem('refreshToken'));
   // localStorage.setItem('accessToken','');
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

   if (accessToken) {
    console.log("User already logged in");

    // navigate directly to home
     await this.handleLanguageAndNavigate();

    return;
  }
if (refreshToken) {

    try {

      const res: any = await this.http
        .post(`${environment.apiUrl}/retailer/auth/refresh`, { refreshToken })
        .toPromise();

      if (res?.accessToken) {

        await this.storageService.set('accessToken', res.accessToken);

        console.log("Access token refreshed");

        await this.handleLanguageAndNavigate();
        return;

      }

    } catch (err) {

      console.error("Refresh failed", err);

    }
  }
  // if both tokens missing → login
  this.router.navigate(['/dashboard']);
    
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
  handleBackButton() {
  this.platform.backButton.subscribeWithPriority(10, async () => {

    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    const isLoggedIn = !!accessToken || !!refreshToken;

    const targetPage = isLoggedIn ? '/home' : '/dashboard';

    if (this.router.url === targetPage) {
      App.exitApp();
      return;
    }

    await this.menu.close();
    this.router.navigateByUrl(targetPage, { replaceUrl: true });
  });
}
  checkLogin() {
    const mobile = localStorage.getItem('mobileNo');
    const session = localStorage.getItem('sessionId');

    this.loggedIn = !!mobile && !!session;

    if (this.loggedIn) {
      this.customerShopName = localStorage.getItem('shopName') || '';
    }
  }
  ngOnInit() {
  this.customerShopName = localStorage.getItem('shopName') || '';
  }
  goHome() {
  this.menu.close();
  this.router.navigate(['/home']);
}

goOrders() {
  this.menu.close();
  this.router.navigate(['/my-orders']);
}

goProfile() {
  this.menu.close();
  this.router.navigate(['/customer-profile']);
}

changeLanguage() {
  this.menu.close();
  console.log('Change language clicked');
}

 async logout() {
    this.menu.close();

    try {
      const accessToken = localStorage.getItem('accessToken');

      if (accessToken) {
        await firstValueFrom(
          this.http.post(
            `${environment.apiUrl}/retailer/auth/logout`,
            {},
            {
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
          )
        );
      }
    } catch (err) {
      console.error('Logout API failed:', err);
    } finally {
      await this.storageService.clear();
      this.customerShopName = '';
      await this.router.navigate(['/dashboard']);
    }
  }

}