import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ConstantesUnitesComponent } from './constantes-unites.component';
import { ConstantesUnitesService } from '../../../services/constantesUnites/constantes-unites.service';
import { Unite } from '../../../models/unite';
import { of } from 'rxjs';
import { Variable } from '../../../models/variable';

describe('ConstantesUnitesComponent', () => {
  let component: ConstantesUnitesComponent;
  let fixture: ComponentFixture<ConstantesUnitesComponent>;
  let serviceMock: any;

  const mockConstantes: Variable[] = [
    { id: 1, nom: 'Gravité', max: 9.81, min: 9.81, increment: 0.01 },
    { id: 2, nom: 'Pression Atmosphérique', max: 1013.25, min: 1013.25, increment: 1 }
  ];

  const mockUnites: Unite[] = [
    { id: 1, nom: 'Kilogramme' },
    { id: 2, nom: 'Mètre' }
  ];

  beforeEach(async () => {
    serviceMock = {
      getConstantes: jasmine.createSpy('getConstantes').and.returnValue(of(mockConstantes)),
      getUnites: jasmine.createSpy('getUnites').and.returnValue(of(mockUnites)),
      addConstante: jasmine.createSpy('addConstante').and.returnValue(of(null)),
      addUnite: jasmine.createSpy('addUnite').and.returnValue(of(null)),
      updateConstante: jasmine.createSpy('updateConstante').and.returnValue(of(null)),
      deleteConstante: jasmine.createSpy('deleteConstante').and.returnValue(of(null)),
      updateUnite: jasmine.createSpy('updateUnite').and.returnValue(of(null)),
      deleteUnite: jasmine.createSpy('deleteUnite').and.returnValue(of(null)),
    };

    await TestBed.configureTestingModule({
      declarations: [ConstantesUnitesComponent],
      imports: [FormsModule, HttpClientModule],
      providers: [
        { provide: ConstantesUnitesService, useValue: serviceMock }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConstantesUnitesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });


  it('should load constantes and unites on init', () => {
    expect(serviceMock.getConstantes).toHaveBeenCalled();
    expect(serviceMock.getUnites).toHaveBeenCalled();
    expect(component.constantes).toEqual(mockConstantes);
    expect(component.unites).toEqual(mockUnites);
  });


  it('should delete a constante and reload constantes', () => {
    component.selectedConstante = mockConstantes[0];
    component.deleteConstante();

    expect(serviceMock.deleteConstante).toHaveBeenCalledWith(mockConstantes[0].id);
    expect(serviceMock.getConstantes).toHaveBeenCalled();
  });


  it('should delete a unite and reload unites', () => {
    component.selectedUnite = mockUnites[0];
    component.deleteUnite();

    expect(serviceMock.deleteUnite).toHaveBeenCalledWith(mockUnites[0].id);
    expect(serviceMock.getUnites).toHaveBeenCalled();
  });

  it('should modify a constante and reload constantes', () => {
    component.selectedConstante = { ...mockConstantes[0], max: 20 };
    component.modifyConstante();

    expect(serviceMock.updateConstante).toHaveBeenCalledWith(mockConstantes[0].id, component.selectedConstante);
    expect(serviceMock.getConstantes).toHaveBeenCalled();
  });
});
