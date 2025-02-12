using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using ProjetSynthese.Server;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Services;
using System.Security.Claims;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class StatusControllerShould
    {
        private readonly StatusController _controller;
        private readonly Mock<IStatusService> _mockStatusService;
        private readonly Mock<UserManager<IdentityUser>> _mockUserManager;

        public StatusControllerShould()
        {
            _mockStatusService = new Mock<IStatusService>();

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

            _controller = new StatusController(_mockUserManager.Object, _mockStatusService.Object);
        }

        [Fact]
        public async Task GetActiviteStatusAsync_RetourneOkResult_QuandActiviteExiste()
        {
            // Arrange
            var activiteId = 1;
            var expectedStatusActivite = new StatusActivite { ActiviteId = activiteId };

            _mockStatusService.Setup(r => r.GenerateStatusActiviteAsync(activiteId, "1"))
                .ReturnsAsync(expectedStatusActivite);

            // Act
            var result = await _controller.GetActiviteStatusAsync(activiteId);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var actualStatusActivite = Assert.IsType<StatusActivite>(okResult.Value);
            Assert.Equal(expectedStatusActivite.ActiviteId, actualStatusActivite.ActiviteId);
        }

        [Fact]
        public async Task GetActiviteStatusAsync_RetourneNotFound_QuandActiviteNExistePas()
        {
            // Arrange
            var activiteId = 1;

            _mockStatusService.Setup(r => r.GenerateStatusActiviteAsync(activiteId, "1"))
                .ReturnsAsync((StatusActivite)null);

            // Act
            var result = await _controller.GetActiviteStatusAsync(activiteId);

            // Assert
            Assert.IsType<NotFoundObjectResult>(result);
        }

        [Fact]
        public async Task GetActivitesStatusAsync_RetourneOkResult_QuandActiviteExiste()
        {
            // Arrange
            var statusActivites = new List<StatusActivite>
            {
                new StatusActivite { ActiviteId = 1 },
                new StatusActivite { ActiviteId = 2 },
                new StatusActivite { ActiviteId = 3 }
            };

            _mockStatusService.Setup(r => r.GenerateStatusActivitesAsync("1"))
                .ReturnsAsync(statusActivites);

            // Act
            var result = await _controller.GetActivitesStatusAsync();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var actualStatusActivites = Assert.IsType<List<StatusActivite>>(okResult.Value);
            Assert.Equal(statusActivites.Count, actualStatusActivites.Count);
        }

        [Fact]
        public async Task GetExerciceStatusAsync_RetourneOkResult_QuandExerciceNExistePas()
        {
            // Arrange
            var exerciceId = 1;
            var expectedStatusExercice = new StatusExercice { ExerciceId = exerciceId, NbQuestionTotal = 3, NbQuestionReussi = 2, ExerciceStatus = InstanceStatus.EnCours };

            _mockStatusService.Setup(r => r.GenerateStatusExerciceAsync(exerciceId, "1"))
                .ReturnsAsync(expectedStatusExercice);

            // Act
            var result = await _controller.GetExerciceStatusAsync(exerciceId);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var actualStatusExercice = Assert.IsType<StatusExercice>(okResult.Value);
            Assert.Equal(expectedStatusExercice.ExerciceId, actualStatusExercice.ExerciceId);
            Assert.Equal(expectedStatusExercice.NbQuestionTotal, actualStatusExercice.NbQuestionTotal);
            Assert.Equal(expectedStatusExercice.NbQuestionReussi, actualStatusExercice.NbQuestionReussi);
            Assert.Equal(expectedStatusExercice.ExerciceStatus, actualStatusExercice.ExerciceStatus);
        }

        [Fact]
        public async Task GetExerciceStatusAsync_RetourneNotFound_QuandExerciceNExistePas()
        {
            // Arrange
            var exerciceId = 1;

            _mockStatusService.Setup(r => r.GenerateStatusExerciceAsync(exerciceId, "1"))
                .ReturnsAsync((StatusExercice)null);

            // Act
            var result = await _controller.GetExerciceStatusAsync(exerciceId);

            // Assert
            Assert.IsType<NotFoundObjectResult>(result);
        }

        [Fact]
        public async Task GetActivitesStatusEnseignantAsync_ReturnOkResult_WhenStatsExist()
        {
            // Arrange
            var statsParGroupe = new List<object>
            {
                new { GroupeId = 1, GroupeNom = "Groupe 1", Stats = new Dictionary<InstanceStatus, int>() }
            };

            _mockStatusService.Setup(s => s.GetActiviteStatsByGroupForEnseignantAsync("1"))
                .ReturnsAsync(statsParGroupe);

            // Act
            var result = await _controller.GetActivitesStatusEnseignantAsync();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var actualStats = Assert.IsType<List<object>>(okResult.Value);
            Assert.Single(actualStats);
        }
    }
}