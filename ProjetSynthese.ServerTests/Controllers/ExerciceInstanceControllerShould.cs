using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Services;
using Microsoft.AspNetCore.Identity;
using Moq;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using ProjetSynthese.Server.Models;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class ExerciceInstanceControllerShould
    {
        private readonly ExerciceInstanceController _exerciceInstanceController;
        private readonly Mock<IExerciceInstanceService> _mockExerciceInstanceService;
        private readonly Mock<UserManager<IdentityUser>> _mockUserManager;

        public ExerciceInstanceControllerShould()
        {

            // Mock exercice instance
            _mockExerciceInstanceService = new Mock<IExerciceInstanceService>();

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

            // Création de l'instance du contrôleur
            _exerciceInstanceController = new ExerciceInstanceController(_mockUserManager.Object, _mockExerciceInstanceService.Object);
        }

        [Fact]
        public async Task GetOrGenerateExerciceInstanceAsync_ShouldReturnOk_WhenExerciceInstanceIsFound()
        {
            // Arrange
            int exerciceId = 1;
            bool nouvelleInstance = true;
            var utilisateur = new IdentityUser { Id = "id" };
            var exerciceInstance = new ExerciceInstance { Id = 1, ExerciceId = exerciceId };

            _mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>())).ReturnsAsync(utilisateur);
            _mockExerciceInstanceService.Setup(s => s.GetOrGenerateExerciceInstanceAsync(exerciceId, utilisateur.Id, nouvelleInstance))
                                         .ReturnsAsync(exerciceInstance);

            // Act
            var result = await _exerciceInstanceController.GetOrGenerateExerciceInstanceAsync(exerciceId, nouvelleInstance);

            // Assert
            var actionResult = Assert.IsType<ActionResult<ExerciceInstance>>(result);
            var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
            var returnedInstance = Assert.IsType<ExerciceInstance>(okResult.Value);
            Assert.Equal(exerciceInstance.Id, returnedInstance.Id);
        }

        [Fact]
        public async Task GetOrGenerateExerciceInstanceAsync_ShouldReturnForbidden_QuandUtilisateurPasAuthentifier()
        {
            // Arrange
            int exerciceId = 1;
            bool nouvelleInstance = true;
            _mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>())).ReturnsAsync((IdentityUser)null);

            // Act
            var result = await _exerciceInstanceController.GetOrGenerateExerciceInstanceAsync(exerciceId, nouvelleInstance);

            // Assert
            var actionResult = Assert.IsType<ActionResult<ExerciceInstance>>(result);
            var objectResult = Assert.IsType<ObjectResult>(actionResult.Result);
            Assert.Equal(403, objectResult.StatusCode);
        }

        [Fact]
        public async Task GetMostRecentReponsesUtilisateur_ShouldReturnOk_QuandReponsePasTrouve()
        {
            // Arrange
            int exerciceInstanceId = 1;
            int questionId = 1;
            var responses = new List<ReponseUtilisateur> { new ReponseUtilisateur {Id=0 } };

            _mockExerciceInstanceService.Setup(s => s.GetMostRecentReponsesUtilisateur(exerciceInstanceId, questionId))
                                         .ReturnsAsync(responses);

            // Act
            var result = await _exerciceInstanceController.GetMostRecentReponsesUtilisateur(exerciceInstanceId, questionId);

            // Assert
            var actionResult = Assert.IsType<ActionResult<List<ReponseUtilisateur>>>(result);
            var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
            var returnedResponses = Assert.IsType<List<ReponseUtilisateur>>(okResult.Value);
            Assert.Equal(responses, returnedResponses);
        }

        [Fact]
        public async Task RepondreQuestion_ShouldReturnUnauthorized_QuandUtilisateurPasAuthentifier()
        {
            // Arrange
            int exerciceInstanceId = 1;
            int questionId = 1;
            var reponses = new List<string> { "reponse" };
            _mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<System.Security.Claims.ClaimsPrincipal>())).ReturnsAsync((IdentityUser)null);

            // Act
            var result = await _exerciceInstanceController.RepondreQuestion(exerciceInstanceId, questionId, reponses);

            // Assert
            var actionResult = Assert.IsType<ActionResult<List<ReponseUtilisateur>>>(result);
            var unauthorizedResult = Assert.IsType<UnauthorizedObjectResult>(actionResult.Result);
            Assert.Equal("Utilisateur non authentifié.", unauthorizedResult.Value);
        }

        [Fact]
        public async Task RepondreQuestion_ShouldReturnOk_QuandReponseRepondu()
        {
            // Arrange
            int exerciceInstanceId = 1;
            int questionId = 1;
            var reponses = new List<string> { "reponse" };
            var utilisateur = new IdentityUser { Id = "id" };
            var responses = new List<ReponseUtilisateur> { new ReponseUtilisateur { Id = 0 } };

            _mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<System.Security.Claims.ClaimsPrincipal>())).ReturnsAsync(utilisateur);
            _mockExerciceInstanceService.Setup(s => s.RepondreQuestionAsync(exerciceInstanceId, questionId, reponses, utilisateur.Id))
                                         .ReturnsAsync(responses);

            // Act
            var result = await _exerciceInstanceController.RepondreQuestion(exerciceInstanceId, questionId, reponses);

            // Assert
            var actionResult = Assert.IsType<ActionResult<List<ReponseUtilisateur>>>(result);
            var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
            var returnedResponses = Assert.IsType<List<ReponseUtilisateur>>(okResult.Value);
            Assert.Equal(responses, returnedResponses);
        }
    }
}
