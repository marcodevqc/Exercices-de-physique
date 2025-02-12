import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddQuestionGraphiqueComponent } from './add-question-graphique.component';
import { FormsModule } from '@angular/forms'; // Ajoutez ceci si vous utilisez des formulaires
import { QuillModule } from 'ngx-quill'; // Si vous utilisez Quill pour l'éditeur de texte
import { HttpClientTestingModule } from '@angular/common/http/testing'; // Si vous utilisez des services HTTP
import { DomSanitizer } from '@angular/platform-browser';
import { RichTextBoxComponent } from '../../assets/rich-text-box/rich-text-box.component'
//'./components/assets/rich-text-box/rich-text-box.component';

describe('AddQuestionGraphiqueComponent', () => {
  let component: AddQuestionGraphiqueComponent;
  let fixture: ComponentFixture<AddQuestionGraphiqueComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddQuestionGraphiqueComponent, RichTextBoxComponent],
      imports: [
        FormsModule,  // Ajoutez ceci si votre composant utilise des formulaires
        QuillModule.forRoot(), // Ajoutez ceci si vous utilisez Quill
        HttpClientTestingModule  // Pour les services qui font des appels HTTP
      ],
      providers: [
        DomSanitizer // Assurez-vous que le service est disponible pour les tests
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(AddQuestionGraphiqueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
