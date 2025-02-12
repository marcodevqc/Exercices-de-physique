import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import Quill from 'quill';

@Component({
  selector: 'app-rich-text-box',
  templateUrl: './rich-text-box.component.html',
  styleUrls: ['./rich-text-box.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RichTextBoxComponent),
      multi: true,
    },
  ],
})
export class RichTextBoxComponent {
  private _editorContent = ''; // Contenu de l'éditeur
  public quillInstance!: Quill; // Instance de Quill
  private isProgrammaticChange = false; // Empêche les mises à jour

  @Input()
  set editorContent(value: string) {
    this._editorContent = value || '';
    if (this.quillInstance) {
      this.quillInstance.root.innerHTML = this._editorContent;
    }
  }

  get editorContent(): string {
    return this._editorContent;
  }

  @Input() editorModules!: any;

  @Output() editorContentChange = new EventEmitter<string>(); // Emet les changements de contenu

  // ControlValueAccessor methods
  writeValue(value: any): void {
    this._editorContent = value || '';
    if (this.quillInstance) {
      this.isProgrammaticChange = true;
      this.quillInstance.root.innerHTML = this._editorContent;
      this.isProgrammaticChange = false;
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
    console.log("change")
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
    console.log("touch")
  }

  setDisabledState?(isDisabled: boolean): void {
    // Optionnel : désactiver l'éditeur
  }

  //garder ses methodes pour que les tests passe
  //ses methodes ne sont pas a l'origine du bug
  private onChange: any = () => {
    console.log("change")
  };
  private onTouched: any = () => {
    console.log("touch")
  };

  /**
   * Remplace les caractères spéciaux comme "^", "*", et "/" par des exposants, multiplication et division.
   */
  remplacerSpecialCaracteres(text: string): string {
    if (!text) return '';

    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/html');
    const pElements = doc.getElementsByTagName('p');

    // exposants
    const superscriptMap: Record<string, string> = {
      '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
      '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
    };

    // remplacer les exposants
    const replaceExponents = (text: string) => {
      return text.replace(/\^(\d+)/g, (_, digits) => {
        return digits.split('').map((digit: string) => superscriptMap[digit] || digit).join('');
      });
    };

    // Remplace les caractères spéciaux dans chaque paragraphe
    Array.from(pElements).forEach((p) => {
      let content = p.innerHTML || '';

      content = content.replace(/\*/g, '&times;'); // Multiplication
      content = content.replace(/\//g, '&divide;'); // Division
      content = replaceExponents(content); // Exposants

      p.innerHTML = content;
    });

    // retourne le contenu modifié
    return doc.body.innerHTML || '';
  }

  /**
   * Gère les changements de contenu dans l'éditeur et émet les modifications.
   */
  onContentChange(content: string) {
    if (!this.isProgrammaticChange && this.quillInstance) {
      const selection = this.quillInstance.getSelection();
      const updatedContent = this.remplacerSpecialCaracteres(content);

      if (this.quillInstance.root.innerHTML !== updatedContent) {
        this.isProgrammaticChange = true;
        this.quillInstance.clipboard.dangerouslyPasteHTML(updatedContent);

        if (selection) {
          this.quillInstance.setSelection(selection);
        }

        this.isProgrammaticChange = false;
      }
      this._editorContent = updatedContent; // Met à jour _editorContent avec le contenu modifié
      this.editorContentChange.emit(updatedContent);
    } else {
      // Met à jour _editorContent même si quillInstance est indéfini
      this._editorContent = content; // Ajout de cette ligne
      this.editorContentChange.emit(content);
    }
  }


  /**
   * Appelé lors de l'initialisation de l'éditeur Quill.
   */
  onEditorCreated(editor: Quill) {
    console.log("editor")

    this.quillInstance = editor;

    this.quillInstance.on('text-change', () => {
      if (!this.isProgrammaticChange) {
        const content = this.quillInstance.root.innerHTML;
        this.onContentChange(content);
      }
    });
  }
}
