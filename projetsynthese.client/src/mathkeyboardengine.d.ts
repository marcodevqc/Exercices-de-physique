declare module 'MathKeyboardEngine' {

  export function getEditModeLatex(k: KeyboardMemory, latexConfiguration: LatexConfiguration): string;

  export function firstAfterOrNull<T>(array: T[], element: T): T | null;

  export function getViewModeLatex(x: TreeNode | Placeholder | KeyboardMemory, latexConfiguration: LatexConfiguration): string;

  export function remove<T>(array: T[], element: T): void;

  export function firstBeforeOrNull<T>(array: T[], element: T): T | null;

  export function concatLatex(...latexArray: string[]): string;

  export function last<T>(array: T[]): T;

  export function lastOrNull<T>(array: T[]): T | null;

  export function endsWithLatexCommand(latex: string): boolean;

  export function isLetter(c: string): boolean;

  export function deleteRight(k: KeyboardMemory): void;

  export function encapsulate(nodes: TreeNode[], encapsulatingPlaceholder: Placeholder): void;

  export function deleteSelection(k: KeyboardMemory): void;

  export function deleteLeft(k: KeyboardMemory): void;

  export function deleteOuterBranchingNodeButNotItsContents(nonEmptyPlaceholder: Placeholder): void;

  export function encapsulateAllPartsOfNumberWithDigitsLeftOfIndex(exclusiveRightIndex: number, siblingNodes: TreeNode[], toPlaceholder: Placeholder): void;

  export function insert(k: KeyboardMemory, toInsert: TreeNode | TreeNode[]): void;

  export function getFirstNonEmptyOnLeftOf(placeholderArray: Placeholder[], element: Placeholder): Placeholder | null;

  export declare function insertWithEncapsulateCurrent(k: KeyboardMemory, newNode: BranchingNode, config?: {
    deleteOuterRoundBracketsIfAny?: boolean;
  }): void;

  export function moveDown(k: KeyboardMemory): void;

  export function moveLeft(k: KeyboardMemory): void;

  export function moveRight(k: KeyboardMemory): void;

  export function insertWithEncapsulateSelection(k: KeyboardMemory, newNode: BranchingNode): void;

  export function insertWithEncapsulateSelectionAndPrevious(k: KeyboardMemory, newNode: BranchingNode): void;

  export function moveUp(k: KeyboardMemory): void;

  export function enterSelectionMode(k: KeyboardMemory): void;

  export function popSelection(k: KeyboardMemory): TreeNode[];

  export function setSelectionDiff(k: KeyboardMemory, diffWithCurrent: number): void;

  export function leaveSelectionMode(k: KeyboardMemory): void;

  export function inSelectionMode(k: KeyboardMemory): boolean;

  export function selectRight(k: KeyboardMemory): void;

  export function selectLeft(k: KeyboardMemory): void;

  export class KeyboardMemory {
    readonly syntaxTreeRoot: Placeholder;
    current: Placeholder | TreeNode;
    selectionDiff: number | null;
    inclusiveSelectionRightBorder: TreeNode | null;
    inclusiveSelectionLeftBorder: TreeNode | Placeholder | null;
  }

  export class LatexConfiguration {
    activePlaceholderShape: string;
    activePlaceholderColor?: string;
    passivePlaceholderShape: string;
    passivePlaceholderColor?: string;
    selectionHightlightStart: string;
    selectionHightlightEnd: string;
    get activePlaceholderLatex(): string;
    get passivePlaceholderLatex(): string;
  }

  export class LatexParserConfiguration {
    additionalDigits: string[] | null;
    decimalSeparatorMatchers: string[];
    preferredDecimalSeparator?: (() => string) | string | null;
    preferRoundBracketsNode: boolean;
  }

  export abstract class BranchingNode extends TreeNode {
    placeholders: Placeholder[];
    constructor(leftToRight: Placeholder[]);
    getMoveDownSuggestion(_fromPlaceholder: Placeholder): Placeholder | null;
    getMoveUpSuggestion(_fromPlaceholder: Placeholder): Placeholder | null;
  }

  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  type BracePairContent = {
    content: string;
    rest: string;
  };
  export function getBracketPairContent(opening: string, closing: string, sWithOpening: string): BracePairContent;
  export { };

  export abstract class LeafNode extends TreeNode {
  }

  export abstract class TreeNode {
    parentPlaceholder: Placeholder;
    abstract getLatexPart(k: KeyboardMemory, latexConfiguration: LatexConfiguration): string;
    getLatex(k: KeyboardMemory, latexConfiguration: LatexConfiguration): string;
  }

  export function parseLatex(latex: string | null, latexParserConfiguration?: LatexParserConfiguration): KeyboardMemory;

  export class AscendingBranchingNode extends StandardBranchingNode {
    getMoveDownSuggestion(fromPlaceholder: Placeholder): Placeholder | null;
    getMoveUpSuggestion(fromPlaceholder: Placeholder): Placeholder | null;
  }

  export class StandardBranchingNode extends BranchingNode {
    private readonly before;
    private readonly then;
    private readonly rest;
    constructor(before: string, then: string, ...rest: string[]);
    getLatexPart(k: KeyboardMemory, latexConfiguration: LatexConfiguration): string;
  }

  export class MatrixNode extends BranchingNode {
    private readonly matrixType;
    private readonly grid;
    private readonly width;
    constructor(matrixType: string, width: number, height: number);
    getLatexPart(k: KeyboardMemory, latexConfiguration: LatexConfiguration): string;
    getMoveDownSuggestion(fromPlaceholder: Placeholder): Placeholder | null;
    getMoveUpSuggestion(fromPlaceholder: Placeholder): Placeholder | null;
    private getPositionOf;
  }

  export class RoundBracketsNode extends StandardBranchingNode {
    constructor(leftBracketLatex?: string, rightBracketLatex?: string);
  }

  export class DecimalSeparatorNode extends PartOfNumberWithDigits {
    private readonly latex;
    constructor(latex?: string | (() => string));
    getLatexPart(_k: KeyboardMemory, _latexConfiguration: LatexConfiguration): string;
  }

  export class DescendingBranchingNode extends StandardBranchingNode {
    getMoveDownSuggestion(fromPlaceholder: Placeholder): Placeholder | null;
    getMoveUpSuggestion(fromPlaceholder: Placeholder): Placeholder | null;
  }

  export abstract class PartOfNumberWithDigits extends LeafNode {
  }

  export class Placeholder {
    parentNode: BranchingNode | null;
    nodes: TreeNode[];
    getLatex(k: KeyboardMemory, latexConfiguration: LatexConfiguration): string;
  }

  export class DigitNode extends PartOfNumberWithDigits {
    private readonly latex;
    constructor(digit: string);
    getLatexPart(_k: KeyboardMemory, _latexConfiguration: LatexConfiguration): string;
  }

  export class StandardLeafNode extends LeafNode {
    private readonly latex;
    constructor(latex: string | (() => string));
    getLatexPart(_k: KeyboardMemory, _latexConfiguration: LatexConfiguration): string;
  }


}
