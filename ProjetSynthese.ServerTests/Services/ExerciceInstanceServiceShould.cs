using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Services;
using ProjetSynthese.Server;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Moq;
using ProjetSynthese.Server.Models.Question;
using AutoMapper;
using ProjetSynthese.Server.Controllers;
using Microsoft.AspNetCore.Mvc;
using ProjetSynthese.Server.Models.Reponse;

namespace ProjetSynthese.ServerTests.Services
{
    public class ExerciceInstanceServiceShould
    {
        private readonly IExerciceInstanceService _exerciceInstanceService;
        private readonly Mock<ILatexService> _mockLatexService;
        private readonly MyDbContext _context;

        private List<Exercice> _exercices = new List<Exercice>();
        private List<Variable> _variables = new List<Variable>();
        private List<ExerciceInstance> _exerciceInstances = new List<ExerciceInstance>();

        public ExerciceInstanceServiceShould()
        {
            // Configuration de la mémoire à chaque test
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            _context = new MyDbContext(options);

            _context.Database.EnsureDeleted();
            _context.Database.EnsureCreated();

            _mockLatexService = new Mock<ILatexService>();

            // Création de l'instance du contrôleur
            _exerciceInstanceService = new ExerciceInstanceService(_context, _mockLatexService.Object);
        }

        [Fact]
        public async Task GetOrGenerateExerciceInstanceAsync_RetourneNouvelleInstaceExerciceInstance()
        {
            InitialisationDeDonnees();

            //verifier le nombre d'instances d'ExerciceInstaces avant et après
            Assert.Equal(2, _context.ExercicesInstance.Count());

            var result = await _exerciceInstanceService.GetOrGenerateExerciceInstanceAsync(1, "1", true);
            var exerciceInstance = Assert.IsType<ExerciceInstance>(result);

            Assert.Equal(_context.ExercicesInstance?.Count(), 3);
            Assert.Equal("Le Transfert Thermodynamique", exerciceInstance.Exercice?.Titre);
        }

        [Fact]
        public async Task GenerateVariableInstanceShouldWorkWithGoodValues()
        {
            InitialisationDeDonnees();

            var result = await _exerciceInstanceService.GetOrGenerateExerciceInstanceAsync(1, "1", true);
            var exerciceInstance = Assert.IsType<ExerciceInstance>(result);

            Assert.NotNull(exerciceInstance.VariablesInstance);
            Assert.NotEmpty(exerciceInstance.VariablesInstance);

            // min max si valeur est 34.1 peut devenir 34.100002
            var expectedValues = new List<float> { 34f, 34.1f, 34.2f, 34.3f, 34.4f, 34.5f };

            var var1 = exerciceInstance.VariablesInstance[0];
            Assert.NotNull(var1);
            Assert.IsType<VariableInstance>(var1);
            Assert.Equal("t", var1.Variable?.Nom);
            Assert.Contains(var1.Valeur, expectedValues);

            // test que min max peut etre inverser
            var var2 = exerciceInstance.VariablesInstance[1];
            Assert.NotNull(var2);
            Assert.IsType<VariableInstance>(var2);
            Assert.Equal("t2", var2.Variable?.Nom);
            Assert.Contains(var2.Valeur, expectedValues);

            // test les Increment > 1 et que incrément compte a partir de 0 et non min ou max
            expectedValues = new List<float> { 100, 110, 120 };

            var var3 = exerciceInstance.VariablesInstance[2];
            Assert.NotNull(var3);
            Assert.IsType<VariableInstance>(var3);
            Assert.Equal("m", var3.Variable?.Nom);
            Assert.Contains(var3.Valeur, expectedValues);

            // test les valeurs min max éguales (Increment devrait etre ignoré dans ce cas si)
            var var4 = exerciceInstance.VariablesInstance[3];
            Assert.NotNull(var4);
            Assert.IsType<VariableInstance>(var4);
            Assert.Equal("c", var4.Variable?.Nom);
            Assert.Equal(100.1f, var4.Valeur);

            // test si aucune valeurs n'est valide = 0
            var var5 = exerciceInstance.VariablesInstance[4];
            Assert.NotNull(var5);
            Assert.IsType<VariableInstance>(var5);
            Assert.Equal("none", var5.Variable?.Nom);
            Assert.Equal(0, var5.Valeur);
        }

        [Fact]
        public async Task RepondreQuestionAsync_ErreurExerciceInstanceExistePas()
        {
            // Arange
            InitialisationDeDonnees();

            // Act et Assert
            await Assert.ThrowsAsync<Exception>(async () => await _exerciceInstanceService.RepondreQuestionAsync(999, 1, [], "1"));
        }

        [Fact]
        public async Task RepondreQuestionAsync_ErreurExerciceInstanceAppartientPas()
        {
            // Arange
            InitialisationDeDonnees();

            // Act et Assert
            await Assert.ThrowsAsync<UnauthorizedAccessException>(async () => await _exerciceInstanceService.RepondreQuestionAsync(1, 1, [], "999"));
        }

        [Fact]
        public async Task RepondreQuestionAsync_ErreurAucuneReponses()
        {
            // Arange
            InitialisationDeDonnees();

            // Act et Assert
            await Assert.ThrowsAsync<ArgumentException>(async () => await _exerciceInstanceService.RepondreQuestionAsync(1, 1, [], "1"));
        }

        [Fact]
        public async Task RepondreQuestionAsync_NullLorsqueQuestionExistePas()
        {
            // Arange
            InitialisationDeDonnees();

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 999, ["12"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 0);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionDeroulanteMultipleQuestionTousBon()
        {
            // Arange
            InitialisationDeDonnees();

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 1, ["reponse", "reponse"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 2);
            // S'assure que toutes les réponses sont bonne
            foreach (var reponse in reponses)
            {
                Assert.True(reponse.IsCorrect, "IsCorrect doit être True pour la réponse.");
            }
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionDeroulanteMultipleQuestionTousMauvais()
        {
            // Arange
            InitialisationDeDonnees();

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 1, ["pasreponse", "pasreponse"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 2);
            // S'assure que toutes les réponses sont mauvaise
            foreach (var reponse in reponses)
            {
                Assert.False(reponse.IsCorrect, "IsCorrect doit être False pour la réponse.");
            }
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionDeroulanteMultipleQuestionReponseManquanteAutomatiquementMauvaise()
        {
            // Arange
            InitialisationDeDonnees();

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 1, ["pasreponse", "pasreponse", "reponsedetrop"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 3);
            // S'assure que toutes les réponses sont mauvaise
            foreach (var reponse in reponses)
            {
                Assert.False(reponse.IsCorrect, "IsCorrect doit être False pour la réponse.");
            }
        }

        // Question Numérique
        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueBonneReponseAucuneMarge()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(2f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 2, ["2"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est bonne
            Assert.True(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueMauvaiseReponseAucuneMarge()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(3f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 2, ["2"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est mauvaise
            Assert.False(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueBonneReponseAucuneMargeChiffreApresVirgulePlusHaut()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(2f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 2, ["2.000"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est bonne
            Assert.True(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueMauvaiseReponseAucuneMargeChiffreApresVirgulePlusHaut()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(2f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 2, ["2.1"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est mauvaise
            Assert.False(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueBonneReponseAvecChiffreApresVirgule()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(2.1f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 3, ["2.1"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est bonne
            Assert.True(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueMauvaiseReponseAvecChiffreApresVirgule()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(2.1f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 3, ["2.2"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est mauvaise
            Assert.False(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueBonneReponseAvecMargeErreur()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(100f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 4, ["101"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est bonne
            Assert.True(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueMauvaiseReponseAvecMargeErreur()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(100f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 4, ["101.1"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est mauvaise
            Assert.False(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueBonneReponseAvecMargeErreurNegatif()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(-100f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 4, ["-101"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est bonne
            Assert.True(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueMauvaiseReponseAvecMargeErreurNegatif()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(-100f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 4, ["-102"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est mauvaise
            Assert.False(reponses?[0].IsCorrect);
        }

        [Fact]
        public async Task RepondreQuestionAsync_RepondreQuestionNumeriqueMauvaiseReponsePositifAvecMargeErreurNegatif()
        {
            // Arange
            InitialisationDeDonnees();

            _mockLatexService.Setup(service => service.CalculateLatex(It.IsAny<string>(), It.IsAny<List<string>>(), It.IsAny<List<float>>()))
                .ReturnsAsync(-100f);

            // Act
            var result = await _exerciceInstanceService.RepondreQuestionAsync(1, 4, ["100"], "1");
            var reponses = Assert.IsType<List<ReponseUtilisateur>>(result);

            // Assert
            Assert.Equal(reponses?.Count(), 1);
            // S'assure que la réponse est mauvaise
            Assert.False(reponses?[0].IsCorrect);
        }

        public void InitialisationDeDonnees()
        {
            _exercices = new List<Exercice> {
                  new Exercice
                  {
                      Id = 1,
                      Titre = "Le Transfert Thermodynamique",
                      Enonce = "Un objet est chauffé à {t} et transféré à un milieu à {t2}. Calcule la quantité de chaleur perdue si sa masse est de {m} kg et sa capacité thermique est de {c}.",
                      NumeroExercice = 1,
                      DemarcheDisponible = false,
                      AuteurUtilisateurId = "02c5236d-ca42-48f6-9ea1-c57d11c46604",
                      IsPublique = true,
                      ActiviteId = 1,
                      Questions=[
                          new QuestionDeroulante{
                                Enonce = "Enoncer de test",
                                Id = 1,
                                ReponseTexte = "Ceci est un text de question deroulante {0}, {1}",
                                Reponses = [
                                    new ReponseDeroulante{
                                        IsAnswer = true,
                                        PositionTexte = 0,
                                        Valeur="reponse"
                                    },
                                    new ReponseDeroulante{
                                        IsAnswer = false,
                                        PositionTexte = 0,
                                        Valeur="pasreponse"
                                    },
                                    new ReponseDeroulante{
                                        IsAnswer = false,
                                        PositionTexte = 1,
                                        Valeur="pasreponse"
                                    },
                                    new ReponseDeroulante{
                                        IsAnswer = true,
                                        PositionTexte = 1,
                                        Valeur="reponse"
                                    }
                                ]
                          },
                          new QuestionNumerique{
                                Enonce = "Enoncer de test",
                                Id = 2,
                                Reponses = [
                                    new ReponseNumerique{
                                        MargeErreur = 0,
                                        Valeur = "valeur sera mock",
                                        ChiffreApresVirgule = 0,
                                    }
                                ]
                          },
                          new QuestionNumerique{
                                Enonce = "Enoncer de test",
                                Id = 3,
                                Reponses = [
                                    new ReponseNumerique{
                                        MargeErreur = 0,
                                        Valeur = "valeur sera mock",
                                        ChiffreApresVirgule = 1,
                                    }
                                ]
                          },
                          new QuestionNumerique{
                                Enonce = "Enoncer de test",
                                Id = 4,
                                Reponses = [
                                    new ReponseNumerique{
                                        MargeErreur = 1,
                                        Valeur = "valeur sera mock",
                                        ChiffreApresVirgule = 1,
                                    }
                                ]
                          }
                      ]
                  },
                  new Exercice
                  {
                      Id = 2,
                      Titre = "Le mouvement",
                      Enonce = "Timi lance un objet A une vitesse de {v}. Cet objet a une masse de {m}. Répondez aux questions suivantes.",
                      NumeroExercice = 2,
                      DemarcheDisponible = false,
                      AuteurUtilisateurId = "02c5236d-ca42-48f6-9ea1-c57d11c46604",
                      IsPublique = false,
                      ActiviteId = 1
                  }
            };

            _variables = new List<Variable>
            {
                new Variable // min max si valeur est 34.1 peut devenir 34.100002
                {
                    Id = 1,
                    Nom = "t",
                    Min = 34,
                    Max = 34.5f,
                    Increment = 0.1f,
                    Unite = "°C",

                    ExerciceId = 1,
                },
                new Variable // test que min max peut etre inverser
                {
                    Id = 2,
                    Nom = "t2",
                    Min = 34.5f,
                    Max = 34,
                    Increment = 0.1f,
                    Unite = "°C",

                    ExerciceId = 1,
                },
                new Variable // test les Increment > 1 et que incrément compte a partir de 0 et non min ou max
                {
                    Id = 3,
                    Nom = "m",
                    Min = 98,
                    Max = 122,
                    Increment = 10f,
                    Unite = "kg",

                    ExerciceId = 1,
                },
                new Variable // test les valeurs min max éguales (Increment devrait etre ignoré dans ce cas si)
                {
                    Id = 4,
                    Nom = "c",
                    Min = 100.1f,
                    Max = 100.1f,
                    Increment = 1f,
                    Unite = "j/g",

                    ExerciceId = 1,
                },
                new Variable // test si aucune valeurs n'est valide...
                {
                    Id = 5,
                    Nom = "none",
                    Min = 10,
                    Max = 50,
                    Increment = 100,
                    Unite = "none",

                    ExerciceId = 1,
                }
            };

            _exerciceInstances = new List<ExerciceInstance> {
                new ExerciceInstance
                {
                    Id = 1,
                    ExerciceId= 1,
                    UtilisateurId= "1",
                    DateGenere = DateTime.Parse("2024-11-12T10:51:43.8946938"),
                    Exercice = _exercices[0],
                },
                new ExerciceInstance
                {
                    Id = 2,
                    ExerciceId= 2,
                    UtilisateurId= "1",
                    DateGenere = DateTime.Parse("2024-12-12T10:51:43.8946938"),
                    Exercice = _exercices[1],
                }
            };

            _context.Exercices.AddRange(_exercices);
            _context.SaveChanges();

            _context.Variables.AddRange(_variables);
            _context.SaveChanges();

            _context.ExercicesInstance.AddRange(_exerciceInstances);
            _context.SaveChanges();
        }
    }
}
