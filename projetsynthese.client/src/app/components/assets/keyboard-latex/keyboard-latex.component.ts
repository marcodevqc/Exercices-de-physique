/* eslint-disable @typescript-eslint/no-explicit-any */
import { Component, EventEmitter, HostListener, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges} from '@angular/core';
import * as mke from 'MathKeyboardEngine';
import katex from 'katex';
import { VariableNumeriqueService } from '../../../services/variableNumerique/variable-numerique.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-keyboard-latex',
  templateUrl: './keyboard-latex.component.html',
  styleUrl: './keyboard-latex.component.css'
})
export class KeyboardLatexComponent implements OnInit, OnChanges, OnDestroy {
  //Événement à appeler pour retourner la formule katex vers le component parent
  @Output() formuleKatex = new EventEmitter<string[]>();
  @Input() whereIsRTB = "";

  keyboardVariables: string[] = []; // liste local pour ne pas avoir 2 fois la meme variable
  constanteUrl: string | undefined;
  latexConfiguration: any;
  keyboardMemory: any;
  editModeLatex: any;
  viewModeLatex: any;
  darkSelectionModeColor = '#1668c7';
  lightSelectionModeColor = '#add8e6';
  inShift = false;
  isModalOpen = false;

  constructor(private variableNumeriqueService: VariableNumeriqueService, private router: Router, private location: Location) { }

  ngOnInit(): void {
    this.constanteUrl = `${location.origin}/enseignant/constante`;
    this.initializeKeyboard();
    this.setupLatexInputHandlers();
    if (this.whereIsRTB) {
      console.log('ngOnInit fallback for whereIsRTB:', this.whereIsRTB);
      this.prepopulatePreviousContent();
    }
  }

  onModalOpen() {
    this.initializeKeyboard();
    this.isModalOpen = true;
    this.setVariables(); //réafficher toutes les variables dans le clavier chaque fois que le bouton est peser
    // Fetch whereIsRTB directly from the DOM
    const whereIsRTBElement = document.getElementById('whereIsRTB');
    if (whereIsRTBElement) {
      this.whereIsRTB = whereIsRTBElement.innerText.trim();
      console.log('Fetched whereIsRTB:', this.whereIsRTB);
    } else {
      console.warn('Could not find whereIsRTB element.');
    }

    this.prepopulatePreviousContent(); // Load data based on whereIsRTB
  }

  onModalClose() {
    this.isModalOpen = false;
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['whereIsRTB'] && changes['whereIsRTB'].currentValue) {
      console.log('whereIsRTB changed to:', this.whereIsRTB);
      this.prepopulatePreviousContent();
      console.log('ngchnages'+ this.whereIsRTB)
    }

  }

  ngOnDestroy(): void {
    console.log("KeyboardLatexComponent destroyed. Clearing all saved keyboard memory sessions...");
    this.variableNumeriqueService.clearAllKeyboardSessions();
  }

  setVariables(): void {
    // Fetch updated variables from the service
    const variablesFromService = this.variableNumeriqueService.getVariables();

    // Map variables to their values (or keys if necessary)
    this.keyboardVariables = variablesFromService.map(v => v.value);
  }


  ajoutVariables(variable: string): void {
    if (!variable) {
      console.warn('invalide')
      return
    }
    mke.insert(this.keyboardMemory, new mke.StandardLeafNode(' §' + variable + '§ '));
    this.displayResult();
  }
  
  updateInput(): void {
    const divWhereIsRTB = document.getElementById("whereIsRTB");

    if (divWhereIsRTB) {
      this.whereIsRTB = divWhereIsRTB.innerText;
    }
  }

  private setupLatexInputHandlers(): void {
    // === Experimental feature: parsing a LaTeX string START ===
    const inputToParse = document.getElementById('inputToParse') as HTMLInputElement;
    const inputMirror = document.getElementById('inputMirror') as HTMLElement;
    if (inputToParse && inputMirror) {
      inputToParse.oninput = inputToParse.onpaste = () => {
        const value = inputToParse.value;
        inputMirror.innerText = value.length > 2 ? `${value} ----> Appuyez sur Entrée` : value;
      };

      const parserConfig = new mke.LatexParserConfiguration();
      parserConfig.preferRoundBracketsNode = true;
      parserConfig.decimalSeparatorMatchers = [',', '.'];

      inputToParse.onkeydown = (e) => {
        if (e.code === 'Enter') {
          const nodes = mke.parseLatex(inputToParse.value, parserConfig).syntaxTreeRoot.nodes;
          mke.insert(this.keyboardMemory, nodes);
          this.displayResult();
          inputToParse.value = '';
          inputMirror.innerText = '';
          inputToParse.blur();
          window.scrollTo(0, 0);
        }
      };
    } else {
      console.error("inputToParse or inputMirror element not found.");
    }
    // === Experimental feature: parsing a LaTeX string END ===
  }
  //=== clavier start ===
  @HostListener('document:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent) {
    const inputElement = document.getElementById('inputToParse') as HTMLInputElement;
    if (!this.isModalOpen || (inputElement && document.activeElement === inputElement)) {
      return; // Ignore key events if the modal is not open or input is focused
    }
    const key = event.code;
    if (key.startsWith('NumpadEnter')) {
      return; 
    }
    if (key.startsWith('Shift')) {
      this.inShift = true;
    } else if (this.inShift) {
      const handler = this.physicalKeydownHandlersForShift.find((handler) => handler.canHandle(key));
      if (handler) {
        handler.handle(this.keyboardMemory, key);
      }
    } else {
      const handler = this.physicalKeydownHandlersNoShift.find((handler) => handler.canHandle(key));
      if (handler) {
        handler.handle(this.keyboardMemory, key);
      }
    }
    this.displayResult();
    event.preventDefault();
  }

  @HostListener('document:keyup', ['$event'])
  handleKeyup(event: KeyboardEvent) {
    if (!this.isModalOpen) {
      return; // Ignore key events if the modal is not open
    }
    const key = event.code;
    if (key.startsWith('Shift')) {
      this.inShift = false;
    }
  }
  getDecimalSeparatorPreference = () => (document.getElementById('decimalSeparatorType')?.innerText === 'decimal comma' ? '{,}' : '.');
  getMultiplicationNode = () => new mke.StandardLeafNode(String.raw`\times`);
  //touches physiques
  getSubscriptNode = () => new mke.DescendingBranchingNode('', '_{', '}');
  getSquareBracketsNode = () => new mke.StandardBranchingNode(String.raw`\left[`, String.raw`\right]`);
  getPipesNode = () => new mke.StandardBranchingNode(String.raw`\left|`, String.raw`\right|`);
  getCurlyBracketsNode = () => new mke.StandardBranchingNode(String.raw`\left\{`, String.raw`\right\}`);
  getPowerNode = () => new mke.AscendingBranchingNode('', '^{', '}');
  getFractionNode = () => new mke.DescendingBranchingNode(String.raw`\frac{`, '}{', '}');
  getDecimalSeparatorNode = () => new mke.DecimalSeparatorNode(this.getDecimalSeparatorPreference());


  physicalKeydownHandlersForShift = [
    createHandler((key) => key === 'Digit6', (k) => mke.insertWithEncapsulateCurrent(k, this.getPowerNode())),
    createHandler((key) => key === 'Digit9', (k) => mke.insert(k, new mke.RoundBracketsNode())),
    createHandler((key) => key === 'Digit0', (k) => mke.moveRight(k)),
    createHandler((key) => key === 'Digit8', (k) => mke.insert(k, this.getMultiplicationNode())),
    createHandler((key) => key === 'Equal', (k) => mke.insert(k, new mke.StandardLeafNode('+'))),
    createHandler((key) => key === 'Minus', (k) => mke.insertWithEncapsulateCurrent(k, this.getSubscriptNode())),
    createHandler((key) => key === 'Digit1', (k) => mke.insert(k, new mke.StandardLeafNode('!'))),
    createHandler((key) => key === 'Digit5', (k) => mke.insert(k, new mke.StandardLeafNode(String.raw`\%`))),
    createHandler((key) => key.startsWith('Key'), (k, key) => mke.insert(k, new mke.StandardLeafNode(key[3]))),
    createHandler((key) => key === 'ArrowLeft', (k) => { myEnterSelectionMode(k); mke.selectLeft(k); }),
    createHandler((key) => key === 'ArrowRight', (k) => { myEnterSelectionMode(k); mke.selectRight(k); }),
    createHandler((key) => key === 'Backslash', (k) => mke.insert(k, this.getPipesNode())),
    createHandler((key) => key === 'BracketLeft', (k) => mke.insert(k, this.getCurlyBracketsNode())),
    createHandler((key) => key === 'BracketRight', (k) => mke.moveRight(k)),
    createHandler((key) => key === 'Comma', (k) => mke.insert(k, new mke.StandardLeafNode('<'))),
    createHandler((key) => key === 'Period', (k) => mke.insert(k, new mke.StandardLeafNode('>'))),
    createHandler((key) => key === 'Semicolon', (k) => mke.insert(k, new mke.StandardLeafNode(':'))),
  ];

  selectionModePhysicalKeydownHandlersForShift = [
    createHandler((key) => key == 'Digit6', (k) => mke.insertWithEncapsulateSelectionAndPrevious(k, this.getPowerNode())),
    createHandler((key) => key == 'BracketLeft', (k) => mke.insertWithEncapsulateSelection(k, this.getCurlyBracketsNode())),
    createHandler((key) => key == 'Backslash', (k) => mke.insertWithEncapsulateSelection(k, this.getPipesNode())),
    createHandler((key) => key == 'Digit9', (k) => mke.insertWithEncapsulateSelection(k, new mke.RoundBracketsNode())),
  ];

  selectionModePhysicalKeydownHandlersNoShift = [
    createHandler((key) => key == 'Backspace', (k) => mke.deleteSelection(k)),
    createHandler((key) => key == 'Delete', (k) => mke.deleteSelection(k)),
    createHandler((key) => key == 'BracketLeft', (k) => mke.insertWithEncapsulateSelection(k, this.getSquareBracketsNode())),
    createHandler((key) => key == 'Slash', (k) => mke.insertWithEncapsulateSelection(k, this.getFractionNode())),
  ];

  physicalKeydownHandlersNoShift = [

    createHandler((key) => key.startsWith('Digit'), (k, key) => mke.insert(k, new mke.DigitNode(key[5]))),
    createHandler((key) => key.startsWith('NumpadDivide'), (k) => mke.insertWithEncapsulateCurrent(k, this.getFractionNode(), { deleteOuterRoundBracketsIfAny: true })),
    createHandler((key) => key.startsWith('NumpadMultiply'), (k) => mke.insert(k, this.getMultiplicationNode())),
    createHandler((key) => key.startsWith('NumpadSubtract'), (k) => mke.insert(k, new mke.StandardLeafNode('-'))),
    createHandler((key) => key.startsWith('NumpadAdd'), (k) => mke.insert(k, new mke.StandardLeafNode('+'))),
    createHandler((key) => key.startsWith('NumpadDecimal'), (k) => mke.insert(k, this.getDecimalSeparatorNode())),
    createHandler((key) => key.startsWith('Numpad'), (k, key) => mke.insert(k, new mke.DigitNode(key[6]))),
    createHandler((key) => key.startsWith('Key'), (k, key) => mke.insert(k, new mke.StandardLeafNode(key[3].toLocaleLowerCase()))),
    createHandler((key) => key == 'Backspace', (k) => mke.deleteLeft(k)),
    createHandler((key) => key == 'ArrowLeft', (k) => mke.moveLeft(k)),
    createHandler((key) => key == 'ArrowRight', (k) => mke.moveRight(k)),
    createHandler((key) => key == 'ArrowUp', (k) => mke.moveUp(k)),
    createHandler((key) => key == 'ArrowDown', (k) => mke.moveDown(k)),
    createHandler((key) => key == 'Slash', (k) => mke.insertWithEncapsulateCurrent(k, this.getFractionNode(), { deleteOuterRoundBracketsIfAny: true })),
    createHandler((key) => key == 'Equal', (k) => mke.insert(k, new mke.StandardLeafNode('='))),
    createHandler((key) => key == 'Minus', (k) => mke.insert(k, new mke.StandardLeafNode('-'))),
    createHandler((key) => key == 'Period' || key == 'Comma', (k) => mke.insert(k, this.getDecimalSeparatorNode())),
    createHandler((key) => key == 'BracketLeft', (k) => mke.insert(k, this.getSquareBracketsNode())),
    createHandler((key) => key == 'BracketRight', (k) => mke.moveRight(k)),
    createHandler((key) => key == 'Delete', (k) => mke.deleteRight(k)),
  ];

  //=== clavier end ===

  /**
   * Fonction à appeler pour envoyer la formule au formulaire parent en émettant l'évenement en Output de component
   */
  envoyerFormule(): void {
    // Vérifier si la mémoire contient du contenu valide
    const latexString = mke.getViewModeLatex(this.keyboardMemory, this.latexConfiguration);
    if (!latexString.includes("\\square")) {
      this.cacherErreur();

      // Sauvegarder la mémoire complète du clavier dans le service
      this.variableNumeriqueService.addOrUpdateKeyboardSession(this.whereIsRTB, this.keyboardMemory);

      console.log('Session mémoire sauvegardée:', { whereIsRTB: this.whereIsRTB, keyboardMemory: this.keyboardMemory });

      // Émettre le contenu LaTeX vers le parent
      const lst_str: string[] = [latexString, this.whereIsRTB];
      this.formuleKatex.emit(lst_str);

      // Réinitialiser l'affichage et la mémoire
      const editElement = document.getElementById('typesetEditModeLatex');
      const viewElement = document.getElementById('viewModeLatex');
      if (editElement) editElement.innerText = "";
      if (viewElement) viewElement.innerText = "";

      this.initializeKeyboard()
    } else {
      this.afficherErreur("La formule contient une valeur vide.");
    }
  }

/**
 * Fonction qui réaffiche les formules qui ont été envoyées par le passé pour être possiblement modifiées.
 */
  prepopulatePreviousContent(): void {
    console.log('Préchargement pour RTB:', this.whereIsRTB);

    if (this.whereIsRTB) {
      const savedMemory = this.variableNumeriqueService.getKeyboardSession(this.whereIsRTB);

      if (savedMemory) {
        console.log('Mémoire trouvée:', { whereIsRTB: this.whereIsRTB, savedMemory });

        // Restaurer la mémoire complète du clavier
        this.keyboardMemory = savedMemory;

        this.displayResult();
        console.log("Mémoire du clavier restaurée avec succès.");
      } else {
        console.warn('Aucune mémoire trouvée pour:', this.whereIsRTB);
      }
    }
  }


  /**
   * Fonction qui affiche une erreur dans le clavier
   * @param message Message d'erreur à afficher
   */
  afficherErreur(message: string): void {
    const errorMessageElement = document.getElementById("error-message-clavier");

    if (errorMessageElement) {
      errorMessageElement.textContent = message;
      errorMessageElement.style.display = "block";
    }
  }

  /**
   * Fonciton qui enlève l'erreur dans le clavier
   */
  cacherErreur() {
    const errorMessageElement = document.getElementById("error-message-clavier");

    if (errorMessageElement) {
      errorMessageElement.textContent = "";
      errorMessageElement.style.display = "block";
    }
  }

  initializeKeyboard(): void {
    this.latexConfiguration = new mke.LatexConfiguration();
    this.keyboardMemory = new mke.KeyboardMemory();

    //Création des ViewModels
    this.editModeLatex = mke.getEditModeLatex(this.keyboardMemory, this.latexConfiguration);
    this.viewModeLatex = mke.getViewModeLatex(this.keyboardMemory, this.latexConfiguration);

    const editElement = document.getElementById('typesetEditModeLatex');
    const viewElement = document.getElementById('viewModeLatex');
    if (editElement) editElement.innerText = "";
    if (viewElement) viewElement.innerText = "";
    // Register movement keys
    this.registerKey('moveLeft', mke.moveLeft);
    this.registerKey('moveRight', mke.moveRight);
    this.registerKey('moveUp', mke.moveUp);
    this.registerKey('moveDown', mke.moveDown);

    const deleteLeftButton = document.getElementById('deleteLeft') as HTMLElement;

    if (deleteLeftButton) {
      deleteLeftButton.onclick = () => {
        mke.deleteLeft(this.keyboardMemory); // or mke.deleteSelection(keyboardMemory) depending on desired behavior
        this.displayResult(); // Update the view after deletion
      };
    }

    // Register keys for numbers
    for (let i = 0; i < 10; i++) {
      this.registerNodeKey(`digit${i}`, () => new mke.DigitNode(i.toString()));
    }

    // Register keys for letters
    ['a', 'b', 'c', 'x', 'y', 'z'].forEach((letter) => {
      this.registerNodeKey(letter, () => new mke.StandardLeafNode(letter));
    });
    //['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta', 'Iota',
    //  'Kappa', 'Lambda', 'Mu', 'Nu', 'Xi', 'Omicron', 'Pi', 'Rho', 'Sigma', 'Tau',
    //  'Upsilon', 'Phi', 'Chi', 'Psi', 'Omega', 'varGamma', 'varDelta', 'varTheta',
    //  'varLambda', 'varXi', 'varPi', 'varSigma', 'varUpsilon', 'varPhi', 'varPsi',
    //  'varOmega', 'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta',
    //  'theta', 'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'omicron', 'pi', 'rho',
    //  'sigma', 'tau', 'upsilon', 'phi', 'chi', 'psi', 'omega', 'varepsilon', 'varkappa',
    //  'vartheta', 'thetasym', 'varpi', 'varrho', 'varsigma', 'varphi', 'digamma', 'imath',
    //  'nabla', 'Im']

    // Register other symbols (alpha, beta, etc.)
    [
      'alpha', 'beta', 'gamma','tau' ,'lambda', 'mu', 'pi', 'div', 'sin', 'tan', 'cos',
      'arcsin', 'infty', 'leftarrow', 'rightarrow', 'uparrow', 'downarrow', 'approx', 
      'Alpha', 'Beta', 'Gamma', 'delta', 'nabla', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta', 'Iota',
      'Kappa', 'Lambda', 'Mu', 'Nu', 'Xi', 'Omicron', 'Pi', 'Rho', 'Sigma', 'Tau',
      'Upsilon', 'Phi', 'Chi', 'Psi', 'Omega', 'varGamma', 'varDelta', 'varTheta',
      'varLambda', 'varXi', 'varPi', 'varSigma', 'varUpsilon', 'varPhi', 'varPsi',
      'varOmega', 'epsilon', 'varkappa', 'vartheta', 'thetasym', 'varpi', 'varrho',
      'varsigma', 'digamma', 'zeta', 'eta', 'theta', 'iota', 'kappa', 'imath', 'Im',
      'varphi', 'nu', 'xi', 'omicron', 'rho', 'sigma', 'upsilon', 'phi', 'chi', 'psi',
      'omega', 'varepsilon'
    ].forEach((symbol) => {
      this.registerNodeKey(symbol, () => new mke.StandardLeafNode('\\' + symbol));
    });
    // Decimal Separator
    this.registerNodeKey('decimalSeparator', () => new mke.DecimalSeparatorNode(this.getDecimalSeparatorPreference()));


    // Comparison Operators and Arithmetic Symbols
    this.registerNodeKey('equal', () => new mke.StandardLeafNode('='));
    this.registerNodeKey('notEqual', () => new mke.StandardLeafNode(String.raw`\neq`));
    this.registerNodeKey('lessThan', () => new mke.StandardLeafNode('<'));
    this.registerNodeKey('greaterThan', () => new mke.StandardLeafNode('>'));
    this.registerNodeKey('lessThanOrEqual', () => new mke.StandardLeafNode(String.raw`\leq`));
    this.registerNodeKey('greaterThanOrEqual', () => new mke.StandardLeafNode(String.raw`\geq`));
    this.registerNodeKey('plusminus', () => new mke.StandardLeafNode(String.raw`\pm`));
    this.registerNodeKey('plus', () => new mke.StandardLeafNode('+'));
    this.registerNodeKey('minus', () => new mke.StandardLeafNode('-'));


    this.registerNodeKey('multiply', () => new mke.StandardLeafNode(String.raw`\times`));

    this.registerNodeKey('ratio', () => new mke.StandardLeafNode(':'));
    this.registerNodeKey('faculty', () => new mke.StandardLeafNode('!'));
    this.registerNodeKey('fraction', () => new mke.DescendingBranchingNode(String.raw`\frac{`, '}{', '}'));
    this.registerNodeKey('binomial', () => new mke.DescendingBranchingNode(String.raw`\binom{`, '}{', '}'));
    this.registerNodeKey('power', () => new mke.AscendingBranchingNode('', '^{', '}'));
    this.registerNodeKey('subscript', () => new mke.DescendingBranchingNode('', '_{', '}'));
    this.registerNodeKey('squareRoot', () => new mke.StandardBranchingNode(String.raw`\sqrt{`, '}'));
    this.registerNodeKey('nthRoot', () => new mke.DescendingBranchingNode(String.raw`\sqrt[`, ']{', '}'));
    this.registerNodeKey('roundBrackets', () => new mke.RoundBracketsNode());
    this.registerNodeKey('squareBrackets', () => new mke.StandardBranchingNode(String.raw`\left[`, String.raw`\right]`));
    this.registerNodeKey('pipes', () => new mke.StandardBranchingNode(String.raw`\left|`, String.raw`\right|`));
    this.registerNodeKey('doublePipes', () => new mke.StandardBranchingNode(String.raw`\left\|`, String.raw`\right\|`));
    this.registerNodeKey('curlyBrackets', () => new mke.StandardBranchingNode(String.raw`\left\{`, String.raw`\right\}`));
    this.registerNodeKey('vec', () => new mke.StandardBranchingNode(String.raw`\vec{`, String.raw`}`,)); //vecteur
    this.registerNodeKey('overrightarrow', () => new mke.StandardBranchingNode(String.raw`\overrightarrow{`, String.raw`}`,));
    this.registerNodeKey('overleftarrow', () => new mke.StandardBranchingNode(String.raw`\overleftarrow{`, String.raw`}`,));
    this.registerNodeKey('underrightarrow', () => new mke.StandardBranchingNode(String.raw`\underrightarrow{`, String.raw`}`,));
    this.registerNodeKey('underleftarrow', () => new mke.StandardBranchingNode(String.raw`\underleftarrow{`, String.raw`}`,));
    this.registerNodeKey('underline', () => new mke.StandardBranchingNode(String.raw`\underline{`, String.raw`}`,));
    this.registerNodeKey('overline', () => new mke.StandardBranchingNode(String.raw`\overline{`, String.raw`}`,));

    this.registerNodeKey('hat', () => new mke.StandardBranchingNode(String.raw`\hat{`, String.raw`}`,));  //Pour les estimations ou variables normalisées
    this.registerNodeKey('bar', () => new mke.StandardBranchingNode(String.raw`\sum{`, String.raw`}`,)); //Moyenne ou moyenne arithmétique
    this.registerNodeKey('mathrm', () => new mke.StandardBranchingNode(String.raw`\mathrm{`, String.raw`}`,)); //\mathrm{} : Pour les unités ou notation non italique
    this.registerNodeKey('text', () => new mke.StandardBranchingNode(String.raw`\text{`, String.raw`}`,)); //\text{} : Permet d'insérer du texte explicatif  //ne marche pas avec le clavier
    this.registerNodeKey('dot', () => new mke.StandardBranchingNode(String.raw`\dot{`, String.raw`}`,)); //\text{} : Permet d'insérer du texte explicatif
    this.registerNodeKey('ddot', () => new mke.StandardBranchingNode(String.raw`\ddot{`, String.raw`}`,)); //\text{} : Permet d'insérer du texte explicatif
    this.registerNodeKey('mathbf', () => new mke.StandardBranchingNode(String.raw`\mathbf{`, String.raw`}`,)); //\text{} : Permet d'insérer du texte explicatif


    this.registerNodeKey('naturalNumbers', () => new mke.StandardLeafNode(String.raw`\mathbb{N}`));
    this.registerNodeKey('integers', () => new mke.StandardLeafNode(String.raw`\mathbb{Z}`));
    this.registerNodeKey('realNumbers', () => new mke.StandardLeafNode(String.raw`\mathbb{R}`));
    this.registerNodeKey('isMemberOf', () => new mke.StandardLeafNode(String.raw`\in`));
    this.registerNodeKey('isProperSubsetOf', () => new mke.StandardLeafNode(String.raw`\subset`));
    this.registerNodeKey('isSubsetOf', () => new mke.StandardLeafNode(String.raw`\subseteq`));
    this.registerNodeKey('setDifference', () => new mke.StandardLeafNode(String.raw`\setminus`));
    this.registerNodeKey('exists', () => new mke.StandardLeafNode(String.raw`\exists`));
    this.registerNodeKey('forAll', () => new mke.StandardLeafNode(String.raw`\forall`));
    this.registerNodeKey('not', () => new mke.StandardLeafNode(String.raw`\neg`));
    this.registerNodeKey('or', () => new mke.StandardLeafNode(String.raw`\lor`));
    this.registerNodeKey('and', () => new mke.StandardLeafNode(String.raw`\land`));
    this.registerNodeKey('doubleRightArrow', () => new mke.StandardLeafNode(String.raw`\Rightarrow`));
    this.registerNodeKey('doubleLeftArrow', () => new mke.StandardLeafNode(String.raw`\Leftarrow`));
    this.registerNodeKey('cos-1', () => new mke.StandardLeafNode(String.raw`\cos^{-1}`));
    this.registerNodeKey('taninv', () => new mke.StandardLeafNode(String.raw`\tan^{inv}`));
    this.registerNodeKey('integral', () => new mke.AscendingBranchingNode(String.raw`\int_{`, '}^{', '}'));
    this.registerNodeKey('sum', () => new mke.AscendingBranchingNode(String.raw`\sum_{`, '}^{', '}'));
    this.registerNodeKey('product', () => new mke.AscendingBranchingNode(String.raw`\prod_{`, '}^{', '}'));
    this.registerNodeKey('limit', () => new mke.StandardBranchingNode(String.raw`\lim_{`, '}'));

    //registerNodeKey('subscript', getSubscriptNode, mke.insertWithEncapsulateCurrent, mke.insertWithEncapsulateSelectionAndPrevious);
    //ne fonctionne pas en ce atm
    /*const matrixWidthInputElement = document.getElementById('matrixWidth') as HTMLInputElement;
    const matrixHeightInputElement = document.getElementById('matrixHeight') as HTMLInputElement;

    if (matrixWidthInputElement && matrixHeightInputElement) {
      function reRegisterMatrix(this: any) {
        this.registerNodeKey('pmatrix', () => new mke.MatrixNode('pmatrix', matrixWidthInputElement.value, matrixHeightInputElement.value));
        this.registerNodeKey('vmatrix', () => new mke.MatrixNode('vmatrix', matrixWidthInputElement.value, matrixHeightInputElement.value));
      }

      reRegisterMatrix();
      matrixWidthInputElement.onchange = reRegisterMatrix;
      matrixHeightInputElement.onchange = reRegisterMatrix;
    }*/
    this.registerKey('selectionModeToggle', (k: any) => {
      if (mke.inSelectionMode(k)) {
        this.myLeaveSelectionMode(k);
      } else {
        myEnterSelectionMode(k);
      }
    });

  }


  registerKey(elementId: string, onClickFunction: (memory: any) => void): void {
    const element = document.getElementById(elementId);
    if (element) {
      element.onclick = () => {
        onClickFunction(this.keyboardMemory);
        this.displayResult();  // Call this to update the displayed LaTeX output
      };
    }
  }

  setSelectionModeColor(color: string): void {
    document.body.style.setProperty('--selection-mode-color', color);
    this.setSelectionHightlightStart(color);
  }

  setSelectionHightlightStart(color: string): void {
    this.latexConfiguration.selectionHightlightStart = `\\colorbox{${color}}{\\(\\displaystyle`;
  }

  registerNodeKey(
    elementId: string,
    nodeGetter: () => any,
    onclickFuncForKeyboardMemoryAndNode = mke.insert,
    onclickSelectionModeArrowFuncForKeyboardMemoryAndNode: any = null
  ): void {
    const element = document.getElementById(elementId);
    if (!element) return;

    const latex = mke.getViewModeLatex(nodeGetter(), this.latexConfiguration);
    this.typesetLatexInKey(latex, element);

    element.onclick = () => {
      if (mke.inSelectionMode(this.keyboardMemory)) {
        if (onclickSelectionModeArrowFuncForKeyboardMemoryAndNode) {
          onclickSelectionModeArrowFuncForKeyboardMemoryAndNode(
            this.keyboardMemory,
            nodeGetter()
          );
        } else {
          onclickFuncForKeyboardMemoryAndNode(
            this.keyboardMemory,
            nodeGetter()
          );
        }
        this.myLeaveSelectionMode(this.keyboardMemory);
      } else {
        onclickFuncForKeyboardMemoryAndNode(this.keyboardMemory, nodeGetter());
      }
      this.displayResult();
    };
  }

  displayResult(): void {
     //curseur
    if (this.keyboardMemory.current instanceof mke.Placeholder && this.keyboardMemory.current.nodes.length == 0) {
      this.latexConfiguration.activePlaceholderShape = '■';
    } else {
      this.latexConfiguration.activePlaceholderShape = '|';
    }

    this.editModeLatex = mke.getEditModeLatex(this.keyboardMemory, this.latexConfiguration);
    this.viewModeLatex = mke.getViewModeLatex(this.keyboardMemory, this.latexConfiguration);

    const editElement = document.getElementById('typesetEditModeLatex');
    const viewElement = document.getElementById('viewModeLatex');

    this.typesetLatexInOutputBox(this.editModeLatex, editElement);
    if (viewElement) {
      viewElement.innerText = this.viewModeLatex;
    }
  }

  typesetLatexInKey(latex: string, element: HTMLElement | null): void {
    if (element) {
      katex.render(latex, element, { throwOnError: false });
    }
  }

  typesetLatexInOutputBox(latex: string, element: HTMLElement | null): void {
    if (element) {
      katex.render(`\\displaystyle ${latex}`, element, { throwOnError: false });
    }
  }

  myLeaveSelectionMode(k: any): void {
    mke.leaveSelectionMode(k);
    const elements = document.getElementsByClassName('supportsSelectionMode');
    Array.from(elements).forEach((element) =>
      element.classList.remove('inSelectionMode')
    );
  }

}


// Utility function for creating handlers.
function createHandler(matchingPredicateForKey: (key: string) => boolean, handleForKeyboardMemoryAndKey: (k: any, key: string) => void) {
  return { canHandle: matchingPredicateForKey, handle: handleForKeyboardMemoryAndKey };
}
function myEnterSelectionMode(k: any) {
  mke.enterSelectionMode(k);
  const elements = Array.from(document.getElementsByClassName('supportsSelectionMode'));
  for (const element of elements) {
    element.classList.add('inSelectionMode');
  }
} 
