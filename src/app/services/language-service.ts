import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  constructor(private translate: TranslateService) {}

  initLanguage() {
    const savedLang = localStorage.getItem('language');

    if (savedLang) {
      this.translate.use(savedLang);
      return true;
    }

    this.translate.use('en');
    return false;
  }

  setLanguage(lang: string) {
    localStorage.setItem('language', lang);
    this.translate.use(lang);
  }

  getCurrentLanguage() {
    return localStorage.getItem('language') || 'en';
  }
}