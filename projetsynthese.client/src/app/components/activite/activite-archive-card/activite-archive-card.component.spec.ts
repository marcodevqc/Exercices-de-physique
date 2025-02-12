import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiviteArchiveCardComponent } from './activite-archive-card.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

describe('ActiviteArchiveCardComponent', () => {
  let component: ActiviteArchiveCardComponent;
  let fixture: ComponentFixture<ActiviteArchiveCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiviteArchiveCardComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(ActiviteArchiveCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

