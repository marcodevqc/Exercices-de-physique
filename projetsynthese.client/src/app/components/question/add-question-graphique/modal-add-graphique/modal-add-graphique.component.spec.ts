import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalAddGraphiqueComponent } from './modal-add-graphique.component';

describe('ModalAddGraphiqueComponent', () => {
  let component: ModalAddGraphiqueComponent;
  let fixture: ComponentFixture<ModalAddGraphiqueComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ModalAddGraphiqueComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalAddGraphiqueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
