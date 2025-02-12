using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using Newtonsoft.Json.Linq;
using ProjetSynthese.Server;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.DTOs;
using ProjetSynthese.Server.Models.Question;
using ProjetSynthese.Server.Models.Reponse;
using Xunit;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class ActiviteControllerTests
    {
        private readonly ActiviteController _activiteController;
        private readonly ActiviteController _activiteControllerNonAuthentifie;
        private readonly MyDbContext _context;
        private readonly IMapper _mapper;
        private readonly Mock<UserManager<IdentityUser>> _mockUserManager;
        private readonly Mock<UserManager<IdentityUser>> _mockUserManagerNonAuthentifie;


        public ActiviteControllerTests()
        {
            // Configuration de la base de données en mémoire pour chaque test
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            _context = new MyDbContext(options);

            _context.Database.EnsureDeleted();
            _context.Database.EnsureCreated();

            // Configuration d'AutoMapper
            var config = new MapperConfiguration(cfg =>
            {
                cfg.CreateMap<Activite, ActiviteDto>();
                cfg.CreateMap<Exercice, ExerciceDto>();
                cfg.CreateMap<QuestionChoix, QuestionDto>();
                cfg.CreateMap<Indice, IndiceDto>();
            });
            _mapper = config.CreateMapper();

            // Configuration du mock de userManager
            _mockUserManager = new Mock<UserManager<IdentityUser>>(
                Mock.Of<IUserStore<IdentityUser>>(),
                Mock.Of<IOptions<IdentityOptions>>(),
                Mock.Of<IPasswordHasher<IdentityUser>>(),
                new List<IUserValidator<IdentityUser>>(),
                new List<IPasswordValidator<IdentityUser>>(),
                Mock.Of<ILookupNormalizer>(),
                Mock.Of<IdentityErrorDescriber>(),
                Mock.Of<IServiceProvider>(),
                Mock.Of<ILogger<UserManager<IdentityUser>>>()
);

            // Mock le retour d'un utilisateur
            _mockUserManager.Setup(u => u.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                .ReturnsAsync(new IdentityUser { Id = "1", UserName = "testuser" });

            _mockUserManagerNonAuthentifie = new Mock<UserManager<IdentityUser>>(
    Mock.Of<IUserStore<IdentityUser>>(),
    Mock.Of<IOptions<IdentityOptions>>(),
    Mock.Of<IPasswordHasher<IdentityUser>>(),
    new List<IUserValidator<IdentityUser>>(),
    new List<IPasswordValidator<IdentityUser>>(),
    Mock.Of<ILookupNormalizer>(),
    Mock.Of<IdentityErrorDescriber>(),
    Mock.Of<IServiceProvider>(),
    Mock.Of<ILogger<UserManager<IdentityUser>>>()
);

            // Mock le retour d'un utilisateur non authentifié (aucun utilisateur trouvé)
            _mockUserManagerNonAuthentifie.Setup(u => u.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                .ReturnsAsync((IdentityUser)null);

            // Création de l'instance du contrôleur
            _activiteController = new ActiviteController(_mockUserManager.Object, _context, _mapper);

            _activiteControllerNonAuthentifie = new ActiviteController(_mockUserManagerNonAuthentifie.Object, _context, _mapper);

            var httpContextMock = new Mock<HttpContext>();
            httpContextMock.Setup(h => h.User).Returns(new ClaimsPrincipal());

            _activiteControllerNonAuthentifie.ControllerContext = new ControllerContext
            {
                HttpContext = httpContextMock.Object
            };
        }

        [Fact]
        public async Task GetActivitesAsync_ReturnsListOfActiviteDtos()
        {
            // Arrange - Configuration des données de test
            var activites = new List<Activite>
            {
                new Activite
                {
                    Id = 1,
                    Nom = "Activite Test 1",
                    Description = "Description 1",
                    DateEcheance = DateTime.Now.AddDays(5),
                    DatePublication = DateTime.Now,
                    IsPublique = true,
                    IsArchiver = false,
                    Auteur = new Enseignant { Id = 1, Nom = "Enseignant 1", UtilisateurId = "1" },
                    Exercices = new List<Exercice>
                    {
                        new Exercice
                        {
                            Id = 1,
                            Titre = "Exercice 1",
                            Questions = new List<QuestionBase>
                            {
                                new QuestionChoix
                                {
                                    Id = 1,
                                    Enonce = "Question 1",
                                    Pointage = 10,
                                    Reponses = new List<ReponseBase>
                                    {
                                        new ReponseChoix { Id = 1, Valeur = "Reponse 1" }
                                    }
                                }
                            }
                        }
                    }
                }
            };
            await _context.Activities.AddRangeAsync(activites); // Ajoute les activités à la base de données
            await _context.SaveChangesAsync(); 

            // Exécution de la méthode à tester
            var result = await _activiteController.GetActivitesAsync();

            // Vérification du résultat
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnedActivite = Assert.IsAssignableFrom<IEnumerable<Activite>>(okResult.Value);
            Assert.NotNull(returnedActivite);
            Assert.Equal(activites.Count, returnedActivite.Count());

            //Fonction ne retoune plus de dtos
            //foreach (var dto in returnedActivite)
            //{
            //    Assert.NotNull(dto);
            //    Assert.Contains(dto.Id, new[] { 1 }); 
            //    Assert.Contains(dto.Nom, new[] { "Activite Test 1" });
            //}
        }


        [Fact]
        public async Task GetActivitesAsync_ReturnsEmptyListWhenNoActivities()
        {
            // Exécution de la méthode à tester avec une base de données vide
            var result = await _activiteController.GetActivitesAsync();

            // Vérification du résultat
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var returnedActivite = Assert.IsAssignableFrom<IEnumerable<Activite>>(okResult.Value);
            Assert.Empty(returnedActivite); // Vérifie que la liste retournée est vide
        }

        [Fact]
        public async Task GetActivitesAsync_Exception_ReturnsInternalServerError()
        {
            // Force une exception en disposant le contexte
            _context.Dispose();

            // Exécution de la méthode avec un contexte non valide
            var result = await _activiteController.GetActivitesAsync();

            // Vérification que le code de statut est 500
            var statusCodeResult = Assert.IsType<ObjectResult>(result.Result);
            Assert.Equal(500, statusCodeResult.StatusCode);
            Assert.Contains("Une erreur est survenue lors de la récupération des activités", statusCodeResult.Value.ToString());
        }

        [Fact]
        public async Task GetActiviteAsync_ValidId_RetourneOkAvecDesActivitesDTOS()
        {
            var activite = new Activite
            {
                Id = 1,
                Nom = "Activite Test",
                Description = "Test Description",
                DateEcheance = DateTime.Now.AddDays(5),
                DatePublication = DateTime.Now,
                IsPublique = true,
                IsArchiver = false,
                Auteur = new Enseignant { Id = 1, Nom = "Enseignant Test", UtilisateurId = "1" },
                Exercices = new List<Exercice>
                {
                    new Exercice
                    {
                        Id = 1,
                        Titre = "Exercice 1",
                        Questions = new List<QuestionBase>
                        {
                            new QuestionChoix
                            {
                                Id = 1,
                                Enonce = "Question 1",
                                Pointage = 10,
                                Reponses = new List<ReponseBase>
                                {
                                    new ReponseChoix { Id = 1, Valeur = "Reponse 1" }
                                },
                                Indices = new List<Indice>
                                {
                                    new Indice { Id = 1, IndiceText = "Indice 1" }
                                }
                            }
                        }
                    }
                }
            };
            await _context.Activities.AddAsync(activite); 
            await _context.SaveChangesAsync(); 

            // Exécution de la méthode à tester
            var result = await _activiteController.GetActiviteAsync(1);

            // Vérification du résultat
            if (result.Result is OkObjectResult okResult)
            {
                var returnedValue = okResult.Value;
                if (returnedValue is string)
                {
                    // Si la réponse est une chaîne, cela signifie que les données n'ont pas été trouvées
                    Assert.False(true, "La valeur retournée est une chaîne indiquant qu'aucune donnée n'a été trouvée.");
                }
                else
                {
                    // Vérifie que la réponse est de type ActiviteDto et compare les propriétés
                    var returnedActiviteDto = Assert.IsType<ActiviteDto>(returnedValue);
                    Assert.Equal(activite.Id, returnedActiviteDto.Id);
                    Assert.Equal(activite.Nom, returnedActiviteDto.Nom);
                    Assert.Equal(activite.Description, returnedActiviteDto.Description);
                    Assert.NotEmpty(returnedActiviteDto.Exercices); // Vérifie que les exercices ne sont pas vides
                }
            }
            else
            {
                // Échec si le résultat n'est pas de type OkObjectResult
                Assert.False(true, "Le résultat n'était pas un OkObjectResult.");
            }
        }

        [Fact]
        public async Task GetActiviteAsync_InvalidId_RetourneOkAvecAucunResultat()
        {
            // Test avec un ID inexistant
            var result = await _activiteController.GetActiviteAsync(999); // ID inexistant

            // Vérification du message retourné pour les données non trouvées
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            Assert.Equal("Aucune activité trouvée.", okResult.Value);
        }

        [Fact]
        public async Task GetActiviteAsync_Exception_RetourneInternalServerError()
        {
            // Force une exception en disposant le contexte
            _context.Dispose();

            // Exécution de la méthode avec un contexte non valide
            var result = await _activiteController.GetActiviteAsync(1);

            // Vérification que le code de statut est 500
            var statusCodeResult = Assert.IsType<ObjectResult>(result.Result);
            Assert.Equal(500, statusCodeResult.StatusCode);
            Assert.Contains("Une erreur est survenue lors de la récupération de l'activité", statusCodeResult.Value.ToString());
        }

        [Fact]
        public async Task PostActiviteAsync_ValidActivite_ReturnsCreatedAtActionResult()
        {
            // Arrange
            var activite = new Activite
            {
                Nom = "Test Activité",
                Description = "Description de test",
                DatePublication = DateTime.Now.AddDays(1),
                DateEcheance = DateTime.Now.AddDays(10)
            };

            // Act
            var result = await _activiteController.PostActiviteAsync(activite);

            // Assert
            var createdAtActionResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            Assert.Equal("GetActivite", createdAtActionResult.ActionName);
            Assert.Equal(activite.Id, ((Activite)createdAtActionResult.Value).Id);
        }

        [Fact]
        public async Task PostActiviteAsync_ActiviteSansNom_RetourneBadRequest()
        {
            // Arrange: Activité avec aucun nom
            var activite = new Activite
            {
                Nom = string.Empty,
                Description = "Test description",
                DatePublication = DateTime.Now.AddDays(1),
                DateEcheance = DateTime.Now.AddDays(10)
            };

            // Act: Appel de la méthode
            var result = await _activiteController.PostActiviteAsync(activite);

            // Assert: Vérifie qu'on recoit un BadRequestObjectResult
            var badRequestResult = Assert.IsType<BadRequestObjectResult>(result.Result);

            // Vérifier si on obtient une erreur 400
            Assert.Equal(400, badRequestResult.StatusCode);

        }

        [Fact]
        public async Task GetActivites_NonAuthentifie_RetourneStatusCode401()
        {
            var result = await _activiteControllerNonAuthentifie.GetActivitesAsync();

            var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(result.Result);
            Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
            Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
        }

        [Fact]
        public async Task GetActivite_NonAuthentifie_RetourneStatusCode401()
        {
            var result = await _activiteControllerNonAuthentifie.GetActiviteAsync(1);
            var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(result.Result);
            Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
            Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
        }

        [Fact]
        public async Task GetActiviteByAuteur_NonAuthentifie_RetourneStatusCode401()
        {
            var result = await _activiteControllerNonAuthentifie.GetActiviteByAuteur("IDDD");
            var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(result.Result);
            Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
            Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
        }

        [Fact]
        public async Task GetAllActivitePublique_NonAuthentifie_RetourneStatusCode401()
        {
            var result = await _activiteControllerNonAuthentifie.GetAllActivitePublique(true);
            var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(result.Result);
            Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
            Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
        }

        [Fact]
        public async Task GetActivitesPubliqueOuAuteur_NonAuthentifie_RetourneStatusCode401()
        {
            var result = await _activiteControllerNonAuthentifie.GetActivitesPubliqueOuAuteur("3434");
            var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(result.Result);
            Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
            Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
        }

        [Fact]
        public async Task RendreActivitePrivee_ReturnsUnauthorized_WhenUserNotAuthenticated()
        {
            // Arrange
            _mockUserManager
                .Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                .ReturnsAsync((IdentityUser)null); // Simule un utilisateur non authentifié.

            // Act
            var result = await _activiteController.RendreActivitePrivee(1);

            // Assert
            var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(result);
            Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
        }

    }
}
