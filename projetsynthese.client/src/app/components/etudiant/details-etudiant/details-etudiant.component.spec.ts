import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetailsEtudiantComponent } from './details-etudiant.component';
import { EtudiantService } from '../../../services/etudiant/etudiant.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EtudiantDto } from '../../../models/DTOs/etudiant-dto';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DeleteModalComponent } from '../../assets/delete-modal/delete-modal.component';

describe('DetailsEtudiantComponent', () => {
  let component: DetailsEtudiantComponent;
  let fixture: ComponentFixture<DetailsEtudiantComponent>;
  let etudiantService: EtudiantService;
  let router: Router;
  let modalService: NgbModal;

  const mockEtudiant: EtudiantDto = {
      id: 1,
      nom: 'John Doe',
      utilisateurId: '123',
      numeroEtudiant: '213',
      prenom: 'Gab',
      cours: []
  };

  const activatedRouteStub = {
    paramMap: of(new Map([['id', '1']])),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientTestingModule],
      declarations: [DetailsEtudiantComponent, DeleteModalComponent],
      providers: [
        { provide: EtudiantService, useValue: { getEtudiant: jasmine.createSpy('getEtudiant').and.returnValue(of(mockEtudiant)), deleteEtudiant: jasmine.createSpy('deleteEtudiant').and.returnValue(of(null)) } },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        { provide: Router, useValue: { navigate: jasmine.createSpy() } },
        { provide: NgbModal, useValue: {} }
      ]
    }).compileComponents();


    etudiantService = TestBed.inject(EtudiantService);

  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailsEtudiantComponent);
    component = fixture.componentInstance;
    etudiantService = TestBed.inject(EtudiantService);
    router = TestBed.inject(Router);
    modalService = TestBed.inject(NgbModal);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should delete the student and navigate away', () => {
    const etudiantToDelete = { id: 123 }; 

    component.deleteEtudiant(etudiantToDelete);

    expect(etudiantService.deleteEtudiant).toHaveBeenCalledWith(123);

    expect(router.navigate).toHaveBeenCalledWith(['/admin/etudiants']);
  });


  it('should fetch student details on init', () => {
    component.ngOnInit();
    expect(etudiantService.getEtudiant).toHaveBeenCalledWith(1);
    expect(component.etudiant).toEqual(mockEtudiant);
  });


  it('should delete a student and navigate back to students list', () => {
    component.etudiant = mockEtudiant;
    component.deleteEtudiant(mockEtudiant);
    expect(etudiantService.deleteEtudiant).toHaveBeenCalledWith(mockEtudiant.id);
    expect(router.navigate).toHaveBeenCalledWith(['/admin/etudiants']);
  });

  it('should handle error when deleting a student', () => {
    const error = new Error('Error deleting student');
    (etudiantService.deleteEtudiant as jasmine.Spy).and.returnValue(throwError(() => error));

    spyOn(console, 'error'); 
    component.deleteEtudiant(mockEtudiant);
    expect(console.error).toHaveBeenCalledWith('Error deleting etudiant');
  });


  it('should return correct student count for a group', () => {
    const mockGroupe: any = { etudiants: [{}, {}, {}] };
    const studentCount = component.getStudentCount(mockGroupe);
    expect(studentCount).toBe(3);
  });

  it('should return correct activity count for a group', () => {
    const mockGroupe: any = { activities: [{}, {}] };
    const activityCount = component.getActivityCount(mockGroupe);
    expect(activityCount).toBe(2);
  });

  it('should return correct SN level', () => {
    const snLevel = component.getSnLevel(2);
    expect(snLevel).toBe('SN2');
  });
});
