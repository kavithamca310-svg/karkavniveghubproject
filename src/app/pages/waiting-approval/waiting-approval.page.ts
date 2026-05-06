import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule} from '@ionic/angular';
import { TranslateService ,TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-waiting-approval',
  templateUrl: './waiting-approval.page.html',
  styleUrls: ['./waiting-approval.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule,TranslateModule]
})
export class WaitingApprovalPage implements OnInit {

  constructor() { }

  ngOnInit() {
    
  }
logout() {
    localStorage.removeItem('accessToken');
    window.location.href = '/dashboard';
  }

}
