import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagrammeComponent } from './diagramme.component';

import { HighchartsChartModule } from 'highcharts-angular';

describe('DiagrammeComponent', () => {
  let component: DiagrammeComponent;
  let fixture: ComponentFixture<DiagrammeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DiagrammeComponent],
      imports: [HighchartsChartModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DiagrammeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
