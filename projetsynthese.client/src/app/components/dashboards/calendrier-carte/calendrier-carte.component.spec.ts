import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalendrierCarteComponent } from './calendrier-carte.component';
import { HttpClientModule } from '@angular/common/http'; // Import HttpClientModule

describe('CalendrierCarteComponent', () => {
  let component: CalendrierCarteComponent;
  let fixture: ComponentFixture<CalendrierCarteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CalendrierCarteComponent],
      imports: [HttpClientModule] // Ajout de HttpClientModule ici
    })
      .compileComponents();

    fixture = TestBed.createComponent(CalendrierCarteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
