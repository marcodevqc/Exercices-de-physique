import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KeyboardLatexComponent } from './keyboard-latex.component';
import * as mke from 'MathKeyboardEngine';


describe('KeyboardLatexComponent', () => {
  let component: KeyboardLatexComponent;
  let fixture: ComponentFixture<KeyboardLatexComponent>;

 beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [KeyboardLatexComponent]
    }).compileComponents();

  });

  beforeEach(() => {
    fixture = TestBed.createComponent(KeyboardLatexComponent);
    component = fixture.componentInstance;

    // créer une vrai instance du keyboard
    component.keyboardMemory = new mke.KeyboardMemory();
    component.keyboardMemory.syntaxTreeRoot = new mke.Placeholder();

    component.latexConfiguration = new mke.LatexConfiguration();

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the formula when envoyerFormule is called', () => {
    spyOn(component.formuleKatex, 'emit');

  
    // Simulate adding nodes or elements to the keyboard memory.
    mke.insert(component.keyboardMemory, new mke.StandardLeafNode('x'));
    mke.insert(component.keyboardMemory, new mke.StandardLeafNode('+'));
    mke.insert(component.keyboardMemory, new mke.StandardLeafNode('y'));
    // Simulat une string LaTeX valide dans le composant
    component.latexConfiguration = {}; // Mock configuration
    component.whereIsRTB = 'testRTB';

    // apeller la methode assosciée au bouton
    component.envoyerFormule();

    // regarder que la formule a été émiter
    expect(component.formuleKatex.emit).toHaveBeenCalledWith(['x+y', 'testRTB']);
  });
  it('should add elements to the keyboard and emit the correct formula', () => {
    // Spy on the emit method of the EventEmitter
    spyOn(component.formuleKatex, 'emit');
    // Simulate adding nodes or elements to the keyboard memory.
    component.keyboardMemory = new mke.KeyboardMemory();
    mke.insert(component.keyboardMemory, new mke.StandardLeafNode('x'));
    mke.insert(component.keyboardMemory, new mke.StandardLeafNode('+'));
    mke.insert(component.keyboardMemory, new mke.StandardLeafNode('y'));

    // Call the function to emit the formula.
    component.envoyerFormule();

    // Verify that the emitted formula matches expectations.
    expect(component.formuleKatex.emit).toHaveBeenCalledWith(['x+y', component.whereIsRTB]);
  });
});
