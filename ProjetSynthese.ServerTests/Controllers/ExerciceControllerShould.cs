using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server;
using ProjetSynthese.Server.Models;
using ProjetSynthese.ServerTests.Controllers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Data;
using AutoMapper;
using ProjetSynthese.Server.Models.DTOs;
using Xunit.Sdk;
using System.Diagnostics;
using NuGet.Frameworks;
using ProjetSynthese.Server.Models.Question;
using ProjetSynthese.Server.Models.Reponse;
using Microsoft.AspNetCore.Http;
using Moq;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class ExerciceControllerShould
    {
        private ExerciceController _controller;
        private MyDbContext _dbContext;
        private IMapper _mapper;
        private List<Activite> _activites;
        private Mock<IImageExtractionService> _mockImageExtractionService;
        private readonly string _testAuteurId = "82c98c90-7e67-4127-8a24-c4a0790b295a";
        private UserManager<IdentityUser> _userManager;
        private Mock<UserManager<IdentityUser>> _mockGestionnaireUtilisateur;

        /**
         * Méthode pour initializer la base de données en mémoire pour les tests
         */
        private void SetUpContext() 
        {
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .EnableSensitiveDataLogging()
                .Options;

            var mappingConfig = new MapperConfiguration(mc =>
            {
                mc.AddProfile(new MappingProfile()); // Your mapping profile
            });
            _mapper = mappingConfig.CreateMapper();


            var testUser = new IdentityUser
            {
                Id = _testAuteurId,
                UserName = "testuser@test.com",
                Email = "testuser@test.com",
                NormalizedEmail = "TESTUSER@TEST.COM"
            };

            // Créer et ajouter l'enseignant de test
            var testEnseignant = new Enseignant
            {
                UtilisateurId = _testAuteurId,
                NoEnseignant = "11442",
                Nom = "Test",
                Prenom = "User"
            };


            _activites = new List<Activite>
            {
                    new Activite
                    {
                        Id=4,
                        Nom = "Les Lois de la Thermodynamique",
                        Description = "Comprenez les principes de la thermodynamique.",
                        NumeroActivite = 3,
                        DateEcheance = DateTime.Now.AddDays(4),
                        AuteurUtilisateurId = _testAuteurId,
                        IsPublique = true,
                        DatePublication = DateTime.Now.AddDays(-1),
                    },
                    new Activite
                    {
                        Id=5,
                        Nom = "Les vecteurs",
                        Description = "Les vecteurs c'est fou et dure.",
                        NumeroActivite = 4,
                        DateEcheance = DateTime.Now.AddDays(2),
                        AuteurUtilisateurId = _testAuteurId,
                        IsPublique = false,
                        DatePublication = DateTime.Now.AddDays(-2),
                    }
            };

            _dbContext = new MyDbContext(options);

            _dbContext.Users.Add(testUser);
            _dbContext.Enseignants.Add(testEnseignant);

            _dbContext.Exercices.AddRange(
                   new Exercice
                   {
                       Id = 1,
                       Titre = "Le Transfert Thermodynamique",
                       Enonce = "Un objet est chauffé à {t} et transféré à un milieu à {t2}. Calcule la quantité de chaleur perdue si sa masse est de {m} kg et sa capacité thermique est de {c}.",
                       NumeroExercice = 1,
                       Activite = _activites[0],
                       DemarcheDisponible = false,
                       AuteurUtilisateurId = _testAuteurId,
                       IsPublique = true
                   },
                   new Exercice
                   {
                       Id = 2,
                       Titre = "Le mouvement",
                       Enonce = "Timi lance un objet A une vitesse de {v}. Cet objet a une masse de {m}. Répondez aux questions suivantes.",
                       NumeroExercice = 2,
                       Activite = _activites[1],
                       DemarcheDisponible = false,
                       AuteurUtilisateurId = _testAuteurId,
                       IsPublique = false
                   }
            );
            _dbContext.SaveChanges();
            _dbContext.Exercices.AsNoTracking().ToList();

            // Setup le service d'extraction d'images
            _mockImageExtractionService = new Mock<IImageExtractionService>();
            _mockImageExtractionService
                .Setup(x => x.ExtractImages(It.IsAny<string>()))
                .Returns((string htmlContent) => Task.FromResult(htmlContent));

            // Configuration correcte du mock UserManager
            _mockGestionnaireUtilisateur = new Mock<UserManager<IdentityUser>>(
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

            var utilisateurTest = new IdentityUser
            {
                Id = _testAuteurId,
                UserName = "testuser@test.com",
                Email = "testuser@test.com"
            };

            // Configuration des méthodes mockées nécessaires
            _mockGestionnaireUtilisateur.Setup(x => x.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                .ReturnsAsync(utilisateurTest);

            _mockGestionnaireUtilisateur.Setup(x => x.FindByIdAsync(_testAuteurId))
                .ReturnsAsync(utilisateurTest);


            _controller = new ExerciceController(_dbContext, _mapper, _mockImageExtractionService.Object, _mockGestionnaireUtilisateur.Object);
            
        }

        /**
         * Méthode pour nettoyer et supprimer le _dbContext après chaque test
         */
        private void CleanUpContext()
        {
            _dbContext.Database.EnsureDeleted();
            _dbContext.Dispose();
        }

        /// <summary>
        ///  Tester que la liste de tout les exercices disponibles dans la base de données
        ///  sont retournés avec le résultat de OK()
        /// </summary>
        /// <returns>List<ExerciceDTO></returns>
        /// 
        
        [Fact]
        public async Task GetAllExercicesAsyncShouldReturnOk()
        {
            SetUpContext();
            try
            {
                var resultat = await _controller.GetListExercicesAsync();
                var okResult = Assert.IsType<OkObjectResult>(resultat.Result);
                var exercices = Assert.IsType<List<ExerciceDto>>(okResult.Value);

                Assert.True(exercices.Count == 2);
            }
            finally
            {
                CleanUpContext();
            }
        }

        /// <summary>
        ///  Tester que la liste vide d'exercices
        ///  sont retournés avec le résultat de OK()
        /// </summary>
        /// <returns>List<ExerciceDTO></returns>
        /// 
        [Fact]
        public async Task GetExercicesAsync_ReturnsEmptyListWhenNoExercices()
        {
            SetUpContext();
            try
            {
                _dbContext.Exercices.RemoveRange(_dbContext.Exercices);
                _dbContext.SaveChanges();

                var result = await _controller.GetListExercicesAsync();

                var okResult = Assert.IsType<OkObjectResult>(result.Result);
                var returnedExerciceDtos = Assert.IsAssignableFrom<IEnumerable<ExerciceDto>>(okResult.Value);
                Assert.Empty(returnedExerciceDtos);
            }
            finally
            {
                CleanUpContext();
            }
        }


        /// <summary>
        ///  Tester que la liste de tout les exercices publique dans la base de données
        ///  sont retournés avec le résultat de OK()
        /// </summary>
        /// <returns>List<ExerciceDTO></returns>
        /// 
        [Fact]
        public async Task GetAllExercicesPubliqueAsyncShouldReturnOk()
        {
            SetUpContext();
            try
            {
                var resultat = await _controller.GetAllPubliqueExercice(true);
                var okResult = Assert.IsType<OkObjectResult>(resultat);
                var exercicesPubliques = Assert.IsAssignableFrom<List<ExerciceDto>>(okResult.Value);

                Assert.True(exercicesPubliques.Count == 1);
            } finally
            {
                CleanUpContext();
            }
        }
        

        /// <summary>
        /// Tester que une liste des exercices avec le auteurId pareil à celui
        /// qui est donner en paramètre est retourné avec le résultat OK()
        /// </summary>
        /// <returns>List<ExerciceDTO></returns>
        [Fact]
        public async Task GetExercice1ByAuteurIdAsyncShouldReturnOk()
        {
            SetUpContext(); // Initialize the fake database context with test data
            try
            {
                // Call the controller method to get exercises by the author ID
                var resultat = await _controller.GetListExerciceByAutheur(_testAuteurId);

                // Assert that the result is an ObjectResult
                var okResultat = Assert.IsType<OkObjectResult>(resultat);

                // Assert that the value is a List<ExerciceDto>
                var exercices = Assert.IsAssignableFrom<List<ExerciceDto>>(okResultat.Value);

                // Assert that the count of exercises returned is 2, since we have added 2 exercises for the test user
                Assert.Equal(2, exercices.Count);
            }
            finally
            {
                CleanUpContext(); // Clean up the context after the test
            }
        }

        /// <summary>
        ///    Tester que l'exercice avec l'identifiant donner en paramètre est retourné
        ///    avec le résultat OK()
        /// </summary>
        /// <returns>ExerciceDTO</returns>
        [Fact]
        public async Task GetExercice2ByIdShouldReturnOk()
        {
            SetUpContext();
            try
            {
                var resultat = await _controller.GetExerciceAsync(2);
                var okResultat = Assert.IsType<OkObjectResult>(resultat);
                var exercice = Assert.IsAssignableFrom<ExerciceDto>(okResultat.Value);

                Assert.True(exercice.Id == 2);
            } finally
            {
                CleanUpContext();
            }
        }

        /// <summary>
        /// Vérifie que le contrôleur retourne une erreur 500 avec un message approprié 
        /// lorsqu'une exception est levée pendant la récupération des exercices
        /// </summary>
        /// <returns>Error 500</returns>
        [Fact]
        public async Task GetExercicesAsync_Exception_ReturnsInternalServerError()
        {
            SetUpContext();

            _dbContext.Dispose();

            var result = await _controller.GetListExercicesAsync();

            var statusCodeResult = Assert.IsType<ObjectResult>(result.Result);
            Assert.Equal(500, statusCodeResult.StatusCode);
            Assert.Contains("Une erreur est survenue lors de la récupération des exercices",
               statusCodeResult.Value.ToString());
        }

        /// <summary>
        ///  Tester que la suppression d'un exercice se fait et que le
        ///  résultat NoContentResult() est retourné
        /// </summary>
        /// <returns>NoContentResult()</returns>
        [Fact]
        public async Task SupprimerExercice1ShouldReturnNoContentResult()
        {
            // Préparation
            SetUpContext();
            try
            {
                // Simuler un utilisateur authentifié qui est l'auteur de l'exercice
                var utilisateurSimule = new IdentityUser
                {
                    Id = _testAuteurId,
                    UserName = "testuser@test.com",
                    Email = "testuser@test.com"
                };

                // Configuration du faux UserManager
                var mockUserStore = new Mock<IUserStore<IdentityUser>>();
                var mockUserManager = new Mock<UserManager<IdentityUser>>(
                    mockUserStore.Object,
                    null, null, null, null, null, null, null, null
                );

                // Configurer le UserManager pour retourner l'utilisateur simulé
                mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                    .ReturnsAsync(utilisateurSimule);

                // Recréer le contrôleur avec le UserManager simulé
                _userManager = mockUserManager.Object;
                _controller = new ExerciceController(_dbContext, _mapper, _mockImageExtractionService.Object, _userManager);

                // Exécution
                var resultat = await _controller.SupprimerExerciceAsync(1);

                // Vérification
                var okResultat = Assert.IsType<NoContentResult>(resultat);
                var reponse = Assert.IsAssignableFrom<NoContentResult>(okResultat);
                var exerciceCount = _dbContext.Exercices.Count();

                Assert.IsType<NoContentResult>(reponse);
                Assert.True(exerciceCount == 1);
            }
            finally
            {
                CleanUpContext();
            }
        }

        /// <summary>
        ///  Tester que la modification d'un exercice se fait et que
        ///  le résultat retourné est Ok()
        /// </summary>
        /// <returns>Exercice</returns>
        [Fact]
        public async Task ModifierExercice2ShouldReturnOkObjectResult()
        {
            SetUpContext();
            try
            {
                // Simuler un utilisateur authentifié qui est l'auteur de l'exercice
                var utilisateurSimule = new IdentityUser
                {
                    Id = _testAuteurId,
                    UserName = "testuser@test.com",
                    Email = "testuser@test.com"
                };

                // Configuration du faux UserManager
                var mockUserStore = new Mock<IUserStore<IdentityUser>>();
                var mockUserManager = new Mock<UserManager<IdentityUser>>(
                    mockUserStore.Object,
                    null, null, null, null, null, null, null, null
                );

                // Configurer le UserManager pour retourner l'utilisateur simulé
                mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                    .ReturnsAsync(utilisateurSimule);

                // Recréer le contrôleur avec le UserManager simulé
                _userManager = mockUserManager.Object;
                _controller = new ExerciceController(_dbContext, _mapper, _mockImageExtractionService.Object, _userManager);

                var nouvelExercice = new Exercice
                {
                    Id = 2,
                    Titre = "Le mouvement modifier",
                    Enonce = "enonce modifier",
                    NumeroExercice = 2,
                    Activite = _activites[1],
                    DemarcheDisponible = false,
                    AuteurUtilisateurId = _testAuteurId,
                    IsPublique = true
                };

                var requestDTO = new ExerciceQuestionDto
                {
                    Exercice = nouvelExercice
                };

                var resultat = await _controller.ModifierExerciceAsync(2, requestDTO);
                var okResultat = Assert.IsType<OkObjectResult>(resultat);
                var exercice = Assert.IsAssignableFrom<Exercice>(okResultat.Value);

                // Vérifications
                Assert.True(exercice.IsPublique);
                Assert.Matches("enonce modifier", exercice.Enonce);
                Assert.Matches("Le mouvement modifier", exercice.Titre);
                Assert.Equal(_testAuteurId, exercice.AuteurUtilisateurId);
            }
            finally
            {
                CleanUpContext();
            }
        }

        /// <summary>
        ///  Tester que l'ajout d'un nouvel exercice se fait et que
        ///  le résultat retourné est OK()
        /// </summary>
        /// <returns>Exercice</returns>
        [Fact]
        public async Task AjouterExerciceShouldReturnOkObjectResult()
        {
            SetUpContext();
            try
            {
                var nouvExercice = new Exercice
                {
                    Id = 3,
                    Titre = "La vitesse pour tester",
                    Enonce = "John lance une balle dans le front a Ginette. Quelle est la vitesse de la balle avant que Ginette se la mange dans face ?",
                    NumeroExercice = 4,
                    ActiviteId = 4,
                    Activite = _activites[0],
                    DemarcheDisponible = false,
                    AuteurUtilisateurId = "02c5236d-ca42-48f6-9ea1-c57d11c46604",
                    IsPublique = true
                };
                var exerciceQuestionDTO = new ExerciceQuestionDto { Exercice = nouvExercice };

                var resultat = await _controller.AjouterExerciceAsync(exerciceQuestionDTO);
                var okResultat = Assert.IsType<OkObjectResult>(resultat);
                var exercice = Assert.IsAssignableFrom<Exercice>(okResultat.Value);

                Assert.True(exercice.Titre == "La vitesse pour tester");
                Assert.True(exercice.Id == 3);
            }
            finally
            {
                CleanUpContext();
            }
        }

        /// <summary>
        /// Test d'ajout d'un exercice à la base de données
        /// @author : Félix Lyrette
        /// </summary>
        /// <returns></returns>
        [Fact]
        public async Task AjouterExercice_DevraitAjouterExerciceDansBD()
        {

            SetUpContext();

            // Création d'un nouvel exercice de test
            Exercice nouvelExercice = new Exercice()
            {
                Id = 10,
                Titre = "Exercice 3",
                Enonce = "Enoncé de l'exercice test",
                NumeroExercice = 5,
                ActiviteId = 4,
                Activite = _activites[0],
                DemarcheDisponible = true,
                AuteurUtilisateurId = "02c5236d-ca42-48f6-9ea1-c57d11c46604",
                IsPublique = true
            };
            var nouvelExerciceDTO = new ExerciceQuestionDto { Exercice = nouvelExercice };

            //Appel de la méthode à tester
            var resultatAjouter = await _controller.AjouterExerciceAsync(nouvelExerciceDTO);

            //Vérification du résultat
            var okResultatAjouter = Assert.IsType<OkObjectResult>(resultatAjouter);

            //Obtention de l'exercice ajouter
            var exercice = Assert.IsAssignableFrom<Exercice>(okResultatAjouter.Value);

            //Vérifications d'ajout
            Assert.True(exercice != null);
            Assert.True(exercice.Id.Equals(10));
        }


        [Fact]
        public async Task GetListExercices_NonAuthentifie_RetourneStatusCode401()
        {
            SetUpContext();
            try
            {
                // Configure le mock UserManager pour retourner null (non authentifié)
                var mockUserStore = new Mock<IUserStore<IdentityUser>>();
                var mockUserManager = new Mock<UserManager<IdentityUser>>(
                    mockUserStore.Object,
                    null, null, null, null, null, null, null, null
                );
                mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                    .ReturnsAsync((IdentityUser)null);

                _userManager = mockUserManager.Object;
                _controller = new ExerciceController(_dbContext, _mapper, _mockImageExtractionService.Object, _userManager);

                var resultat = await _controller.GetListExercicesAsync();

                var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(resultat.Result);
                Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
                Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
            }
            finally
            {
                CleanUpContext();
            }
        }

        [Fact]
        public async Task GetListExercice_NonAuthentifie_RetourneStatusCode401()
        {
            SetUpContext();
            try
            {
                var mockUserStore = new Mock<IUserStore<IdentityUser>>();
                var mockUserManager = new Mock<UserManager<IdentityUser>>(
                    mockUserStore.Object,
                    Mock.Of<IOptions<IdentityOptions>>(),
                    Mock.Of<IPasswordHasher<IdentityUser>>(),
                    new List<IUserValidator<IdentityUser>>(),
                    new List<IPasswordValidator<IdentityUser>>(),
                    Mock.Of<ILookupNormalizer>(),
                    Mock.Of<IdentityErrorDescriber>(),
                    Mock.Of<IServiceProvider>(),
                    Mock.Of<ILogger<UserManager<IdentityUser>>>()
                );

                mockUserManager.Setup(u => u.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                    .ReturnsAsync((IdentityUser)null);

                var httpContextMock = new Mock<HttpContext>();
                httpContextMock.Setup(h => h.User).Returns(new ClaimsPrincipal());

                _controller = new ExerciceController(_dbContext, _mapper, _mockImageExtractionService.Object, mockUserManager.Object);
                _controller.ControllerContext = new ControllerContext
                {
                    HttpContext = httpContextMock.Object
                };

                var resultat = await _controller.GetExerciceAsync(1);

                var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(resultat);
                Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
                Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
            }
            finally
            {
                CleanUpContext();
            }
        }

        [Fact]
        public async Task GetAllPubliqueExercice_NonAuthentifie_RetourneStatusCode401()
        {
            SetUpContext();
            try
            {
                var mockUserStore = new Mock<IUserStore<IdentityUser>>();
                var mockUserManager = new Mock<UserManager<IdentityUser>>(
                    mockUserStore.Object,
                    Mock.Of<IOptions<IdentityOptions>>(),
                    Mock.Of<IPasswordHasher<IdentityUser>>(),
                    new List<IUserValidator<IdentityUser>>(),
                    new List<IPasswordValidator<IdentityUser>>(),
                    Mock.Of<ILookupNormalizer>(),
                    Mock.Of<IdentityErrorDescriber>(),
                    Mock.Of<IServiceProvider>(),
                    Mock.Of<ILogger<UserManager<IdentityUser>>>()
                );

                mockUserManager.Setup(u => u.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                    .ReturnsAsync((IdentityUser)null);

                var httpContextMock = new Mock<HttpContext>();
                httpContextMock.Setup(h => h.User).Returns(new ClaimsPrincipal());

                _controller = new ExerciceController(_dbContext, _mapper, _mockImageExtractionService.Object, mockUserManager.Object);
                _controller.ControllerContext = new ControllerContext
                {
                    HttpContext = httpContextMock.Object
                };

                var resultat = await _controller.GetAllPubliqueExercice(true);

                var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(resultat);
                Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
                Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
            }
            finally
            {
                CleanUpContext();
            }
        }

        [Fact]
        public async Task GetListExerciceByAutheur_NonAuthentifie_RetourneStatusCode401()
        {
            SetUpContext();
            try
            {
                var mockUserStore = new Mock<IUserStore<IdentityUser>>();
                var mockUserManager = new Mock<UserManager<IdentityUser>>(
                    mockUserStore.Object,
                    Mock.Of<IOptions<IdentityOptions>>(),
                    Mock.Of<IPasswordHasher<IdentityUser>>(),
                    new List<IUserValidator<IdentityUser>>(),
                    new List<IPasswordValidator<IdentityUser>>(),
                    Mock.Of<ILookupNormalizer>(),
                    Mock.Of<IdentityErrorDescriber>(),
                    Mock.Of<IServiceProvider>(),
                    Mock.Of<ILogger<UserManager<IdentityUser>>>()
                );

                mockUserManager.Setup(u => u.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                    .ReturnsAsync((IdentityUser)null);

                var httpContextMock = new Mock<HttpContext>();
                httpContextMock.Setup(h => h.User).Returns(new ClaimsPrincipal());

                _controller = new ExerciceController(_dbContext, _mapper, _mockImageExtractionService.Object, mockUserManager.Object);
                _controller.ControllerContext = new ControllerContext
                {
                    HttpContext = httpContextMock.Object
                };

                var resultat = await _controller.GetListExerciceByAutheur("ddd");

                var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(resultat);
                Assert.Equal(StatusCodes.Status401Unauthorized, unauthorizedResult.StatusCode);
                Assert.Equal("Vous devez être connecté pour accéder à cette ressource.", unauthorizedResult.Value);
            }
            finally
            {
                CleanUpContext();
            }
        }



    }
}
