import { AdminActiviteComponent } from './admin-activite.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';


describe('AdminActiviteComponent', () => {
  let component: AdminActiviteComponent;
  let fixture: ComponentFixture<AdminActiviteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [AdminActiviteComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(AdminActiviteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
