import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { authInterceptor } from './app/interceptors/auth-interceptor';
import { importProvidersFrom } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { loaderInterceptor } from './app/interceptors/loader-interceptor';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { firebaseConfig} from './environments/firebase.config';

import {  TranslateModule } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
   provideHttpClient(
      withInterceptors([authInterceptor,loaderInterceptor])
    ),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  importProvidersFrom(
  TranslateModule.forRoot({
    defaultLanguage: 'en',
    loader: provideTranslateHttpLoader({
      prefix: './assets/i18n/',
      suffix: '.json'
    })
  })
),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth())
  ],
}).catch((err) => console.error(err));
