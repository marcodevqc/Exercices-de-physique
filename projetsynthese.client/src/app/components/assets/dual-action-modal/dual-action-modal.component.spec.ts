import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DualActionModalComponent } from './dual-action-modal.component';

describe('DualActionModalComponent', () => {
  let component: DualActionModalComponent;
  let fixture: ComponentFixture<DualActionModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DualActionModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DualActionModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
