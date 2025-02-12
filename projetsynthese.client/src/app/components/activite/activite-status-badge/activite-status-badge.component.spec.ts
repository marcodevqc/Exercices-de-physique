import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiviteStatusBadgeComponent } from './activite-status-badge.component';

describe('ActiviteStatusBadgeComponent', () => {
  let component: ActiviteStatusBadgeComponent;
  let fixture: ComponentFixture<ActiviteStatusBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiviteStatusBadgeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiviteStatusBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
