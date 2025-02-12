import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccordeonItemComponent } from './accordeon-item.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('AccordeonItemComponent', () => {
  let component: AccordeonItemComponent;
  let fixture: ComponentFixture<AccordeonItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AccordeonItemComponent],
      imports: [RouterTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccordeonItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
