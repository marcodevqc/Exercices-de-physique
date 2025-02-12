using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using NotFoundResult = Microsoft.AspNetCore.Mvc.NotFoundResult;
using Microsoft.EntityFrameworkCore;
using Moq;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Models;
using Xunit;
using System.Linq;
using Microsoft.EntityFrameworkCore.Query;
using ProjetSynthese.Server;
using System.Linq.Expressions;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;


namespace ProjetSynthese.ServerTests.Controllers
{
    public class NotificationControllerShould
    {
        private readonly Mock<MyDbContext> _mockDbContext;
        private readonly NotificationController _controller;
        private readonly UserManager<IdentityUser> _userManager;


        // Méthode de construction de Mock<UserManager<IdentityUser>>
        private Mock<UserManager<IdentityUser>> GetMockUserManager()
        {
            var store = new Mock<IUserStore<IdentityUser>>();
            return new Mock<UserManager<IdentityUser>>(
                store.Object, null, null, null, null, null, null, null, null
            );
        }

        public NotificationControllerShould()
        {
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;
            _mockDbContext = new Mock<MyDbContext>(options);

            // Setup the mock DbSet to support LINQ queries
            var notificationData = new List<Notification>
            {
                new Notification { Id = 1, Message = "Test Notification 1", ActiviteId = null, Date = null },
                new Notification { Id = 2, Message = "Test Notification 2", ActiviteId = null, Date = null }
            }.AsQueryable();

            var mockNotificationSet = new Mock<DbSet<Notification>>();
            mockNotificationSet.As<IQueryable<Notification>>().Setup(m => m.Provider).Returns(notificationData.Provider);
            mockNotificationSet.As<IQueryable<Notification>>().Setup(m => m.Expression).Returns(notificationData.Expression);
            mockNotificationSet.As<IQueryable<Notification>>().Setup(m => m.ElementType).Returns(notificationData.ElementType);
            mockNotificationSet.As<IQueryable<Notification>>().Setup(m => m.GetEnumerator()).Returns(notificationData.GetEnumerator());
            mockNotificationSet.Setup(m => m.FindAsync(It.IsAny<object[]>())).ReturnsAsync((object[] ids) => notificationData.FirstOrDefault(n => n.Id == (int)ids[0]));

            _mockDbContext.Setup(db => db.Set<Notification>()).Returns(mockNotificationSet.Object);
            _controller = new NotificationController(_mockDbContext.Object, _userManager);
        }


        [Fact]
        public async Task ReturnInternalServerError_WhenDeletionFails()
        {
            // Arrange
            int notificationId = 1;
            var notification = new Notification { Id = notificationId, Message = "Test Notification", ActiviteId = null, Date = null };
            _mockDbContext.Setup(db => db.Set<Notification>().FindAsync(notificationId)).ReturnsAsync(notification);
            _mockDbContext.Setup(db => db.SaveChangesAsync(default)).ThrowsAsync(new DbUpdateException("Error deleting notification"));

            // Act
            var result = await _controller.DeleteNotificationAsync(notificationId);

            // Assert
            var objectResult = Assert.IsType<ObjectResult>(result);
            Assert.Equal(500, objectResult.StatusCode);
            Assert.Equal("Une erreur inattendue est survenue.", objectResult.Value);
        }

        [Fact]
        public async Task ReturnNotFound_WhenNotificationDoesNotExist()
        {
            // Arrange
            int notificationId = 999; // ID qui n'existe pas
            _mockDbContext.Setup(db => db.Set<Notification>().FindAsync(notificationId)).ReturnsAsync((Notification)null);

            // Act
            var result = await _controller.DeleteNotificationAsync(notificationId);

            // Assert
            var notFoundResult = Assert.IsType<ObjectResult>(result);
        }

        [Fact]
        public async Task ReturnForbidden_QuandUtilisateurNestPasConnecte()
        {
            // set un utilisateur null
            var mockUserManager = GetMockUserManager();
            mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                           .ReturnsAsync((IdentityUser)null);

            var controller = new NotificationController(_mockDbContext.Object, mockUserManager.Object);

            // lance la methode du controller
            var result = await controller.GetListNotificationsAsync();

            // verifie qu'on retourne forbidden
            var objectResult = Assert.IsType<ObjectResult>(result);
            Assert.Equal(403, objectResult.StatusCode);
            Assert.Equal("Veuillez vous connecter.", objectResult.Value);
        }


        [Fact]
        public async Task AddNotificationSucces()
        {
            // Arrange
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(databaseName: "TestDatabase")
                .Options;

            using (var context = new MyDbContext(options))
            {
                // Mock UserManager
                var mockUserManager = GetMockUserManager();
                mockUserManager.Setup(um => um.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                               .ReturnsAsync(new IdentityUser { Id = "1", Email = "test@test.com", UserName = "test" });

                var controller = new NotificationController(context, mockUserManager.Object);

                var notification = new Notification { Message = "Test Notification" };

                // Act
                var result = await controller.AddNotificationAsync(notification);

                // Assert
                var createdResult = Assert.IsType<CreatedAtActionResult>(result);
                Assert.NotNull(context.Notifications.FirstOrDefault(n => n.Message == "Test Notification"));
            }
        }

    }
}