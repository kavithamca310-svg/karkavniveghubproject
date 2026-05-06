import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WaitingApprovalPage } from './waiting-approval.page';

describe('WaitingApprovalPage', () => {
  let component: WaitingApprovalPage;
  let fixture: ComponentFixture<WaitingApprovalPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(WaitingApprovalPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
