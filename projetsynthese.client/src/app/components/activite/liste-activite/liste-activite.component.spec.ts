import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListeActiviteComponent } from './liste-activite.component';
import { HttpClientTestingModule } from '@angular/common/http/testing'; 
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';  

describe('ListeActiviteComponent', () => {
  let component: ListeActiviteComponent;
  let fixture: ComponentFixture<ListeActiviteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListeActiviteComponent],
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ id: '1' }),
            snapshot: { paramMap: { get: (key: string) => '123' } } 
          }
        }
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ListeActiviteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
