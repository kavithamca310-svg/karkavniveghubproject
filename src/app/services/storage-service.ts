import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
@Injectable({
  providedIn: 'root',
})
export class StorageService {
  async set(key: string, value: string) {
    await Preferences.set({
      key: key,
      value: value
    });
  
    // Debug log for the exact key
    const stored = await Preferences.get({ key });

    console.log(`Stored ${key}:`, stored.value);

    // mirror to localStorage for interceptor
    localStorage.setItem(key, value);
  }
   async get(key: string): Promise<string | null> {
    const { value } = await Preferences.get({ key });

    if (value) {
      localStorage.setItem(key, value);
    }

    return value;
  }
   async remove(key: string) {
    await Preferences.remove({ key });
    localStorage.removeItem(key);
  }
  async clear() {
    await Preferences.clear();
    localStorage.clear();
  }
  async loadTokensToLocalStorage() {
    const accessToken = await this.get('accessToken');
    const refreshToken = await this.get('refreshToken');
    console.log("the access token is present when load "+accessToken);
    if (accessToken) {
      console.log("1");
      localStorage.setItem('accessToken', accessToken);
    }
    console.log("the refresh token is present when load "+refreshToken);
    if (refreshToken) {
      console.log("2");
      localStorage.setItem('refreshToken', refreshToken);
    }
  }
}
