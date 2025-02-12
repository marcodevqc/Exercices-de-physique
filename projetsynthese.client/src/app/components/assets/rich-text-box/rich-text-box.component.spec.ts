import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import { RichTextBoxComponent } from './rich-text-box.component';

describe('RichTextBoxComponent', () => {
  let component: RichTextBoxComponent;
  let fixture: ComponentFixture<RichTextBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RichTextBoxComponent],
      imports: [FormsModule, QuillModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(RichTextBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    // Vérifie que le composant est créé correctement
    expect(component).toBeTruthy();
  });

  it('devrait initialiser léditeur Quill et définir les écouteurs dévénements', () => {
    // Crée un mock complet pour l'éditeur Quill
    const mockEditor = {
      on: jasmine.createSpy('on'), // Simule l'ajout d'un écouteur d'événements
      root: { innerHTML: '' },
      clipboard: {
        dangerouslyPasteHTML: jasmine.createSpy('dangerouslyPasteHTML'),
        convert: jasmine.createSpy('convert').and.returnValue({ ops: [] }) // Simule la conversion en Delta
      },
      getSelection: jasmine.createSpy('getSelection').and.returnValue({ index: 0 }),
      setSelection: jasmine.createSpy('setSelection')
    };

    // Simule l'initialisation de l'éditeur avec onEditorCreated
    component.onEditorCreated(mockEditor as any);

    // Vérifie que le listener pour 'text-change' est ajouté
    expect(mockEditor.on).toHaveBeenCalledWith('text-change', jasmine.any(Function));
  });

  it('devrait gérer les modifications du contenu et émettre le contenu mis à jour', () => {
    spyOn(component.editorContentChange, 'emit');

    // Mock minimaliste pour l'éditeur
    const mockEditor = {
      root: { innerHTML: '' },
      getSelection: jasmine.createSpy('getSelection').and.returnValue({ index: 0 }),
      setSelection: jasmine.createSpy('setSelection'),
      clipboard: {
        dangerouslyPasteHTML: jasmine.createSpy('dangerouslyPasteHTML')
      },
      on: jasmine.createSpy('on').and.callFake((event, callback) => {
        if (event === 'text-change') {
          callback(); // Déclenche le callback lorsque l'événement 'text-change' est émis
        }
      })
    };

    // Simule la création de l'éditeur
    component.onEditorCreated(mockEditor as any);

    const newContent = 'Tester le contenu avec with ^2 et *';
    component.onContentChange(newContent);

    // Vérifie que le changement de contenu est traité correctement
    expect(component.editorContentChange.emit).toHaveBeenCalled();
    expect(mockEditor.clipboard.dangerouslyPasteHTML).toHaveBeenCalled();
    expect(mockEditor.setSelection).toHaveBeenCalled();
  });

  /**
   * Test qui vérifie que WriteValue écrit correctement la valeur donnée
   */
  it('devrait écrire la valeur donnée dans léditeur Quill', () => {
    const mockEditor = {
      root: { innerHTML: '' },
    };
    component.quillInstance = mockEditor as any;

    const value = 'Nouveau contenu';
    component.writeValue(value);

    expect(component.editorContent).toBe(value);
    expect(mockEditor.root.innerHTML).toBe(value);
  });

  /**
   * Méthode qui test l'envoi de données au composantes sans causer d'erreurs
   * même s'il n,est pas initialisé correctement
   */
  it('devrait gérer onContentChange même sans instance Quill définie', () => {
    component.quillInstance = undefined as any;
    spyOn(component.editorContentChange, 'emit');

    const content = 'Test de contenu sans Quill';
    component.onContentChange(content);

    expect(component.editorContentChange.emit).toHaveBeenCalledWith(content);
  });
});
