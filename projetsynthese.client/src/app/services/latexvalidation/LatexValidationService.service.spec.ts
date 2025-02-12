import { TestBed } from '@angular/core/testing';
import { LatexValidationService } from './LatexValidationService.service';

describe('Service de Validation LaTeX - Tests Étendus', () => {
  let service: LatexValidationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LatexValidationService);
  });

  it('devrait valider une expression avec des lettres grecques', () => {
    const result = service.validateAndRenderLatex('\\alpha + \\beta');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  it('devrait valider une expression avec des lettres grecques et des variables', () => {
    const result = service.validateAndRenderLatex('\\alpha + x + \\beta');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  it('devrait valider une expression avec des nombres et des lettres grecques', () => {
    const result = service.validateAndRenderLatex('5 + \\alpha + 2\\beta');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  it('devrait valider des expressions avec des fonctions supportées et des lettres grecques', () => {
    const result = service.validateAndRenderLatex('\\sin(\\alpha) + \\cos(\\beta)');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  it('devrait rejeter une expression LaTeX invalide avec des accolades non appariées', () => {
    const result = service.validateAndRenderLatex('\\alpha + \\beta}');
    expect(result.isValid).toBeFalse();
    expect(result.error).toContain('LaTeX syntax error');
  });

  it('devrait détecter les équations chimiques et les marquer comme non calculables', () => {
    const result = service.validateAndRenderLatex('\\ce{H2O} + \\ce{CO2} \\rightarrow \\ce{C6H12O6} + \\ce{O2}');
    expect(result.isValid).toBeFalse();
    expect(result.calculable).toBeFalse();
  });

  it('devrait valider les expressions avec notation scientifique', () => {
    const result = service.validateAndRenderLatex('\\gamma + \\delta + 3');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  it('devrait valider les expressions avec fonctions et opérateurs', () => {
    const result = service.validateAndRenderLatex('\\sqrt{x} + \\frac{1}{\\alpha}');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });


  // Test pour les équations de module de vecteur
  // Baser sur un latex dans les exercices du prof
  it('test formule module vecteur', () => {
    const result = service.validateAndRenderLatex('\\sqrt{F_x^2 + F_y^2}');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de module de vecteur
  // Baser sur un latex dans les exercices du prof
  it('test formule angle', () => {
    const result = service.validateAndRenderLatex('\\tan^{-1}\\left(\\frac{F_y}{F_x}\\right)');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de mouvement
  // Baser sur un latex dans les exercices du prof
  it('test equation mouvement', () => {
    const result = service.validateAndRenderLatex('\\Delta y = V_{iy}\\Delta t - \\frac{1}{2}g\\Delta t^2');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de vitesse initiale
  // Baser sur un latex dans les exercices du prof
  it('test vitesse initiale', () => {
    const result = service.validateAndRenderLatex('v_{ix} = v_i\\cos\\theta');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de hauteur maximale
  // Baser sur un latex dans les exercices du prof
  it('test hauteur maximale', () => {
    const result = service.validateAndRenderLatex('y_{max} = \\frac{V_{iy}^2}{2g} + y_i');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de conservation d'énergie
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations de conservation d\'énergie', () => {
    const result = service.validateAndRenderLatex('E_i = U_{gi} + K_i = m_1gh_1 + m_2gh_2 + \\frac{1}{2}m_1V_{1i}^2 + \\frac{1}{2}m_2V_{2i}^2');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de mouvement
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations de mouvement', () => {
    const result = service.validateAndRenderLatex('\\Delta y = V_{iy}\\Delta t - \\frac{1}{2}g\\Delta t^2');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de vitesse initiale
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations de vitesse initiale', () => {
    const result = service.validateAndRenderLatex('v_{ix} = v_i\\cos\\theta');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de somme des forces
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations de somme des forces', () => {
    const result = service.validateAndRenderLatex('\\sum F_y = 0');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations avec fractions complexes
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations avec fractions complexes', () => {
    const result = service.validateAndRenderLatex('\\sqrt{\\frac{2(m_2gh_{2i} - m_1gh_{1f})}{m_1 + m_2}}');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();

  });

  // Test pour les équations avec tangente inverse
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations avec tangente inverse', () => {
    const result = service.validateAndRenderLatex('\\theta = \\tan^{-1}\\left(\\frac{F_y}{F_x}\\right)');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations de module de vecteur
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations de module de vecteur', () => {
    const result = service.validateAndRenderLatex('||\\vec{F}|| = \\sqrt{F_x^2 + F_y^2}');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour les équations d'équilibre de forces
  // Baser sur un latex dans les exercices du prof
  it('devrait valider les équations d\'équilibre de forces', () => {
    const result = service.validateAndRenderLatex('T_2 - P_2 = m_2g');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour l'équation du mouvement vertical
  // Basé sur un exercice en ligne
  it('devrait valider l\'équation du mouvement vertical', () => {
    const result = service.validateAndRenderLatex('y = v_{0y}t - \\frac{1}{2}gt^2');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour l'équation de l'énergie cinétique
  // Basé sur un exercice en ligne
  it('devrait valider l\'énergie cinétique', () => {
    const result = service.validateAndRenderLatex('KE = \\frac{1}{2}mv^2');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour l'énergie potentielle gravitationnelle
  // Basé sur un exercice en ligne
  it('devrait valider l\'énergie potentielle gravitationnelle', () => {
    const result = service.validateAndRenderLatex('U = mgh');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour la loi de Coulomb
  // Basé sur un exercice en ligne
  it('devrait valider la loi de Coulomb', () => {
    const result = service.validateAndRenderLatex('F = k\\frac{q_1q_2}{r^2}');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour la loi d'Ohm
  // Basé sur un exercice en ligne
  it('devrait valider la loi d\'Ohm', () => {
    const result = service.validateAndRenderLatex('V = IR');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });

  // Test pour la force de Lorentz
  // Basé sur un exercice en ligne
  it('devrait valider la force de Lorentz', () => {
    const result = service.validateAndRenderLatex('F = q(v \\times B)');
    expect(result.isValid).toBeTrue();
    expect(result.calculable).toBeTrue();
  });


});
