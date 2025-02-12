using ProjetSynthese.Server.Services;
using Moq;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using System.Runtime.InteropServices;

namespace ProjetSynthese.ServerTests.Services
{

    public class LatexServiceShould
    {
        private readonly IConfiguration _configuration;
        private readonly IHostEnvironment _env;
        private readonly LatexService _service;

        public LatexServiceShould()
        {
            var configurationBuilder = new ConfigurationBuilder()
            .SetBasePath(Directory.GetCurrentDirectory())
            .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true);

            // Crée la configuration
            _configuration = configurationBuilder.Build();

            // Mock IHostEnvironment
            var mockHostEnvironment = new Mock<IHostEnvironment>();

            // Setup le retour de ContentRootPath
            mockHostEnvironment.Setup(env => env.ContentRootPath).Returns("../../../../ProjetSynthese.Server");
            _env = mockHostEnvironment.Object;

            // Cree le service
            _service = new LatexService(_configuration, _env);
        }

        [Fact]
        public async Task CalculateLatex_WithValidInputWithParsing_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "2 \\times §valeurX§ + §valeurY§";
            var nomSymboles = new List<string> { "valeurX", "valeurY" };
            var valeurSymboles = new List<float> { 2.0f, 3.0f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(7f, result);
        }

        [Fact]
        public async Task CalculateLatex_WithValidInputNoParsing_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "2 \\times 2 + 3";

            // Act
            var result = await _service.CalculateLatex(expression, new List<string> { }, new List<float> { });

            // Assert
            Assert.Equal(7f, result);
        }

        [Fact]
        public async Task CalculateLatexFromJson_WithValidInputWithParsing_ReturnsExpectedResult()
        {
            // Arrange
            string json = "{\"Expression\": \"2 \\\\times §valeurX§ + §valeurY§\", \"Symboles\": { \"valeurX\": 2, \"valeurY\": 3}}";

            // Act
            var result = await _service.CalculateLatexFromJson(json);

            // Assert
            Assert.Equal(7f, result);
        }

        [Fact]
        public async Task CalculateLatexFromJson_WithValidInputNoParsing_ReturnsExpectedResult()
        {
            // Arrange
            string json = "{\"Expression\": \"1 + 10\"}";

            // Act
            var result = await _service.CalculateLatexFromJson(json);

            // Assert
            Assert.Equal(11f, result);
        }

        [Fact]
        public async Task CalculateLatex_ProfExercice1Questiona_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "\\sqrt{ §Fx§ ^{2}+ §Fy§ ^{2}}";
            var nomSymboles = new List<string> { "Fx", "Fy" };
            var valeurSymboles = new List<float> { 12f, -9f }; 

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(15f, result, 0.01f);

        }

        [Fact]
        public async Task CalculateLatex_ProfExercice1QuestionB()
        {
            string json = "{\"Expression\": \"\\\\tan^{-1}(§Fy§ / §Fx§)\", \"Symboles\": { \"Fy\": 9, \"Fx\": 12 }}";

            // Act
            var result = await _service.CalculateLatexFromJson(json);

            //La réponse du service est en Radiants. Donc, je transforme les Radiants à degrés
            float resultInDegrees = result * (180 / (float)Math.PI);

            // Assert
            Assert.Equal(36.87f, resultInDegrees, 2);
        }

        [Fact]
        public async Task CalculateLatex_ProfExercice1QuestionD()
        {
            string expression = "360- §O§";
            var nomSymboles = new List<string> { "O" };
            var valeurSymboles = new List<float> { 36,7 };

            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            Assert.Equal(323,3, result);
        }


        [Fact]
        public async Task CalculateLatex_ProfExercice2Questionb_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "§m2§ \\times §g§";
            var nomSymboles = new List<string> { "m2", "g" };
            var valeurSymboles = new List<float> { 0.2f, 9.8f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            // TODO vérifié avec le prof je ne comprend la réponse de l'exercice(sa réponse est 0.392)
            Assert.Equal(1.96f, result, 0.01f);
        }

        [Fact]
        public async Task CalculateLatex_ProfExercice2Questionc_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "(§p1§ \\times §g§) - §t1§ \\sin(§theta§ \\times \\frac{§pi§}{180})";
            var nomSymboles = new List<string> { "p1", "g", "t1", "theta", "pi" };
            var valeurSymboles = new List<float> { 0.35f, 9.8f, 0.392f, 30f, 3.14159f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(3.23f, result, 0.01f);
        }

        [Fact]
        public async Task CalculateLatex_ProfExercice2Questiond_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "(§t1§) \\cos(§theta§ \\times \\frac{§pi§}{180})";
            var nomSymboles = new List<string> { "t1", "theta", "pi" };
            var valeurSymboles = new List<float> { 0.392f, 30f, 3.14159f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(0.34f, result, 0.01f);
        }

        [Fact]
        public async Task CalculateLatex_ProfExercice4Questionc_ReturnsExpectedResult()
        {
            // Arrange
            //string expression = "§Viy§ ^{2}-2 §ay§";
            string expression = "§y0§ +\\frac{ §Vfy§ ^{2}- §Viy§ ^{2}}{2 §ay§ }";
            var nomSymboles = new List<string> { "Viy", "ay", "Vfy", "y0" };
            var valeurSymboles = new List<float> { 10.5f, -9.8f, 0f, 16 };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(21.63f, result, 0.01f); // le prof a mit 21.6 mais la réponse est 21.625 
        }

        [Fact]
        public async Task CalculateLatex_ProfExercice5_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "\\sqrt{2 \\times \\frac{(§m2§ - §m1§) \\times 9.8 \\times §h§}{§m1§ + §m2§}}";
            var nomSymboles = new List<string> { "m1", "m2", "h" };
            var valeurSymboles = new List<float> { 3.4f, 4.5f, 2.0f }; // Masses et hauteur

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(2.34f, result, 0.01f);

        }

        // Test pour l'équation du mouvement cinématique avec accélération
        // Formule: v = u + at
        [Fact]
        public async Task CalculateLatex_KinematicEquation_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "§u§ + §a§ \\times §t§";
            var nomSymboles = new List<string> { "u", "a", "t" };
            var valeurSymboles = new List<float> { 10.0f, 2.0f, 5.0f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(20.0f, result);
        }

        // Test pour la formule de l'énergie potentielle
        // Formule: PE = mgh
        [Fact]
        public async Task CalculateLatex_PotentialEnergy_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "§m§ \\times §g§ \\times §h§";
            var nomSymboles = new List<string> { "m", "g", "h" };
            var valeurSymboles = new List<float> { 5.0f, 9.8f, 10.0f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(490.0f, result);
        }

        // Test pour la formule de l'énergie cinétique
        // Formule: KE = 1/2 mv^2
        [Fact]
        public async Task CalculateLatex_KineticEnergy_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "\\frac{1}{2} \\times §m§ \\times (\\§v§ \\times \\§v§)";
            var nomSymboles = new List<string> { "m", "v" };
            var valeurSymboles = new List<float> { 3.0f, 4.0f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(24.0f, result);
        }

        // Test pour la loi d'Ohm
        // Formule: V = IR
        [Fact]
        public async Task CalculateLatex_OhmsLaw_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "§I§ \\times §R§";
            var nomSymboles = new List<string> { "I", "R" };
            var valeurSymboles = new List<float> { 5.0f, 10.0f };

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(50.0f, result);
        }

        // Test pour la formule du travail
        // Formule : W = Fd cos(θ)
        // θ doit être converti en radians
        [Fact]
        public async Task CalculateLatex_WorkFormula_ReturnsExpectedResult()
        {
            // Arrange
            string expression = "§F§ \\times §d§ \\times \\cos(§theta§ \\times \\frac{§pi§}{180})";
            var nomSymboles = new List<string> { "F", "d", "theta", "pi" };
            var valeurSymboles = new List<float> { 50.0f, 10.0f, 60.0f, 3.14159f }; // Force, distance, angle en degrés, et π

            // Act
            var result = await _service.CalculateLatex(expression, nomSymboles, valeurSymboles);

            // Assert
            Assert.Equal(250.0f, result, 0.01f);
        }

    }
}
