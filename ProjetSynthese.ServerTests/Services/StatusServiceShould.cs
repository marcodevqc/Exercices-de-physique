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

namespace ProjetSynthese.ServerTests.Services
{
    public class StatusServiceShould
    {
        private readonly StatusService _service;
        private readonly MyDbContext _context;

        public StatusServiceShould()
        {
            // Configuration de la mémoir à chaque test
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            _context = new MyDbContext(options);

            _context.Database.EnsureDeleted();
            _context.Database.EnsureCreated();

            // Création de l'instance du contrôleur
            _service = new StatusService(_context);
        }

        [Fact]
        public async Task GenerateStatusActiviteAsync_ReturneReussiStatus_QuestionCorrect()
        {

            // Arrange - Configuration des données de test
            var activite = new Activite
            {
                Exercices = new List<Exercice> {
                        new Exercice
                        {
                            Questions = new List<QuestionBase> {
                                new QuestionChoix { }
                            }
                        }
                    }
            };
            _context.Activities.AddRange(activite);
            _context.SaveChanges();

            const string UTILISATEUR_ID = "1";

            var exerciceInstance = new ExerciceInstance
            {
                ExerciceId = activite.Exercices.First().Id,
                UtilisateurId = UTILISATEUR_ID,
                ReponsesUtilisateur = new List<ReponseUtilisateur>
                {
                    new ReponseUtilisateur { QuestionId = activite.Exercices.First().Questions.First().Id, IsCorrect = true }
                }
            };

            _context.ExercicesInstance.AddRange(exerciceInstance);
            _context.SaveChanges();

            // Act
            var status = await _service.GenerateStatusActiviteAsync(activite.Id, UTILISATEUR_ID);

            // Assert
            Assert.NotNull(status);
            Assert.Equal(InstanceStatus.Reussi, status.ActiviteStatus);
        }

        [Fact]
        public async Task GenerateStatusActiviteAsync_ReturneAFaireStatus_QuestionIncorrect()
        {

            // Arrange - Configuration des données de test
            var activite = new Activite
            {
                Exercices = new List<Exercice> {
                        new Exercice
                        {
                            Questions = new List<QuestionBase> {
                                new QuestionChoix { }
                            }
                        }
                    }
            };
            _context.Activities.AddRange(activite);
            _context.SaveChanges();

            const string UTILISATEUR_ID = "1";

            var exerciceInstance = new ExerciceInstance
            {
                ExerciceId = activite.Exercices.First().Id,
                UtilisateurId = UTILISATEUR_ID,
                ReponsesUtilisateur = new List<ReponseUtilisateur>
                {
                    new ReponseUtilisateur { QuestionId = activite.Exercices.First().Questions.First().Id, IsCorrect = false }
                }
            };

            _context.ExercicesInstance.AddRange(exerciceInstance);
            _context.SaveChanges();

            // Act
            var status = await _service.GenerateStatusActiviteAsync(activite.Id, UTILISATEUR_ID);

            // Assert
            Assert.NotNull(status);
            Assert.Equal(InstanceStatus.AFaire, status.ActiviteStatus);
        }

        [Fact]
        public async Task GenerateStatusActiviteAsync_ReturneEnCoursStatus()
        {
            // Arrange - Configuration des données de test
            var activite = new Activite
            {
                Exercices = new List<Exercice> {
                        new Exercice
                        {
                            Questions = new List<QuestionBase> {
                                new QuestionChoix { },
                                new QuestionChoix { },
                            }
                        }
                    }
            };
            _context.Activities.AddRange(activite);
            _context.SaveChanges();

            const string UTILISATEUR_ID = "1";

            var exerciceInstance = new ExerciceInstance
            {
                ExerciceId = activite.Exercices.First().Id,
                UtilisateurId = UTILISATEUR_ID,
                ReponsesUtilisateur = new List<ReponseUtilisateur>
                {
                    new ReponseUtilisateur { QuestionId = activite.Exercices.First().Questions.First().Id, IsCorrect = true }
                }
            };

            _context.ExercicesInstance.AddRange(exerciceInstance);
            _context.SaveChanges();

            // Act
            var status = await _service.GenerateStatusActiviteAsync(activite.Id, UTILISATEUR_ID);

            // Assert
            Assert.NotNull(status);
            Assert.Equal(InstanceStatus.EnCours, status.ActiviteStatus);
        }

        [Fact]
        public async Task GenerateStatusActiviteAsync_ReturneAFaireStatus()
        {
            // Arrange - Configuration des données de test
            var activite = new Activite
            {
                Exercices = new List<Exercice> {
                        new Exercice
                        {
                            Questions = new List<QuestionBase> { new QuestionChoix {  } }
                        }
                    }
            };

            _context.Activities.AddRange(activite);
            _context.SaveChanges();

            // Act
            var status = await _service.GenerateStatusActiviteAsync(activite.Id, "1");

            // Assert
            Assert.NotNull(status);
            Assert.Equal(InstanceStatus.AFaire, status.ActiviteStatus);
        }

        [Fact]
        public async Task GetActiviteStatsByGroupForEnseignantAsync_ReturnStats_WhenEnseignantExists()
        {
            // Arrange
            var enseignant = new Enseignant { Id = 1, UtilisateurId = "1" };
            var groupe = new GroupeCours
            {
                Id = 1,
                Nom = "Groupe 1",
                EnseignantId = enseignant.Id,
                Activities = new List<Activite>
                {
                    new Activite { Id = 1 },
                    new Activite { Id = 2 }
                },
                Etudiants = new List<Etudiant>
                {
                    new Etudiant { UtilisateurId = "2" },
                    new Etudiant { UtilisateurId = "3" }
                },
                EtudiantIdBloquer = new List<int>()
            };
            _context.Enseignants.Add(enseignant);
            _context.LsGroupeCours.Add(groupe);
            await _context.SaveChangesAsync();

            // Act
            var result = await _service.GetActiviteStatsByGroupForEnseignantAsync("1");

            // Assert
            Assert.NotNull(result);
            Assert.Single(result);
            var stats = result.First();
            Assert.Contains("GroupeNom", stats.ToString());
        }

        [Fact]
        public async Task GenerateStatusActiviteAsync_ReturneAFaireStatus_WhenNoExercicesInActivite()
        {
            // Arrange
            var activite = new Activite
            {
                Exercices = new List<Exercice>()
            };
            _context.Activities.AddRange(activite);
            _context.SaveChanges();

            // Act
            var status = await _service.GenerateStatusActiviteAsync(activite.Id, "1");

            // Assert
            Assert.NotNull(status);
            Assert.Equal(InstanceStatus.AFaire, status.ActiviteStatus);
        }

        [Fact]
        public async Task GetExerciseCountsByStatusAsync_ReturnsCorrectCounts()
        {
            // Arrange
            var activite = new Activite
            {
                Exercices = new List<Exercice>
        {
            new Exercice
            {
                Questions = new List<QuestionBase>
                {
                    new QuestionChoix()
                }
            }
        }
            };
            _context.Activities.Add(activite);
            _context.SaveChanges();

            const string UTILISATEUR_ID = "1";
            var exerciceInstance = new ExerciceInstance
            {
                ExerciceId = activite.Exercices.First().Id,
                UtilisateurId = UTILISATEUR_ID,
                ReponsesUtilisateur = new List<ReponseUtilisateur>
        {
            new ReponseUtilisateur { QuestionId = activite.Exercices.First().Questions.First().Id, IsCorrect = false }
        }
            };
            _context.ExercicesInstance.Add(exerciceInstance);
            _context.SaveChanges();

            // Act
            var counts = await _service.GetExerciseCountsByStatusAsync(activite.Id, UTILISATEUR_ID);

            // Assert
            Assert.NotNull(counts);
            Assert.Equal(1, counts.Value.nonCommence);
            Assert.Equal(0, counts.Value.enCours);
            Assert.Equal(0, counts.Value.termine);
        }
    }
}
