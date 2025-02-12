import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MesGroupesComponent } from './mes-groupes.component';
import { GroupeCoursListComponent } from '../../groupe-cours/groupe-cours-list/groupe-cours-list.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { GroupeCoursFiltrePipe } from '../../../pipes/groupe-cours/groupe-cours-filtre/groupe-cours-filtre.pipe';  // Import the pipe
import { FormsModule } from '@angular/forms'; // <-- Import FormsModule

describe('MesGroupesComponent', () => {
  let component: MesGroupesComponent;
  let fixture: ComponentFixture<MesGroupesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        MesGroupesComponent,
        GroupeCoursListComponent,
        GroupeCoursFiltrePipe  // Declare the pipe here
      ],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        FormsModule
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(MesGroupesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
