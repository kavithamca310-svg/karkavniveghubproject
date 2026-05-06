import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class Loaderservice {
   private _loading = new BehaviorSubject<boolean>(false);
  loading$ = this._loading.asObservable();

  // optional message support
  private _message = new BehaviorSubject<string>('Loading...');
  message$ = this._message.asObservable();

  show(message: string = 'Loading...') {
    this._message.next(message);
    this._loading.next(true);
  }

  hide() {
    this._loading.next(false);
  }
}
