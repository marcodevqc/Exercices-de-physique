import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing'; 
import { HistoriqueActiviteExerciceComponent } from './historique-activite-exercice.component';

describe('HistoriqueActiviteExerciceComponent', () => {
  let component: HistoriqueActiviteExerciceComponent;
  let fixture: ComponentFixture<HistoriqueActiviteExerciceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HistoriqueActiviteExerciceComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule 
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(HistoriqueActiviteExerciceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
