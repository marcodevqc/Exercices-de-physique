import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BadgeNumeroterComponent } from './badge-numeroter.component';

describe('BadgeNumeroterComponent', () => {
  let component: BadgeNumeroterComponent;
  let fixture: ComponentFixture<BadgeNumeroterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BadgeNumeroterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BadgeNumeroterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
