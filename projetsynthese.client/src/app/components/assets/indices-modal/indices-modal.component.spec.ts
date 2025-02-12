import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndicesModalComponent } from './indices-modal.component';
import { HttpClientModule } from '@angular/common/http';

describe('IndicesModalComponent', () => {
  let component: IndicesModalComponent;
  let fixture: ComponentFixture<IndicesModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IndicesModalComponent],
      imports: [HttpClientModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndicesModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
