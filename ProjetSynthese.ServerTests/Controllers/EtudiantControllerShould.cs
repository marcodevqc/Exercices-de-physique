using AutoMapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using ProjetSynthese.Server;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.DTOs;
using ProjetSynthese.Server.Models.Question;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Xunit;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class EtudiantControllerShould
    {
        //Attributs nécessaires pour les tests
        private readonly EtudiantController _controller;
        private readonly MyDbContext _dbContext;
        private readonly IMapper _mapper;
        private Mock<UserManager<IdentityUser>> _mockUserManager;

        private Mock<UserManager<IdentityUser>> GetMockUserManager()
        {
            var userStoreMock = new Mock<IUserStore<IdentityUser>>();

            var mockUserManager = new Mock<UserManager<IdentityUser>>(
                userStoreMock.Object, null, null, null, null, null, null, null, null);

            // Setup FindByIdAsync to return an IdentityUser when called
            mockUserManager.Setup(um => um.FindByIdAsync(It.IsAny<string>()))
                .ReturnsAsync((string id) => new IdentityUser { Id = id });

            // Setup DeleteAsync to return a successful result
            mockUserManager.Setup(um => um.DeleteAsync(It.IsAny<IdentityUser>()))
                .ReturnsAsync(IdentityResult.Success);

            return mockUserManager;
        }



        public EtudiantControllerShould()
        {
            var options = new DbContextOptionsBuilder<MyDbContext>()
        .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
        .Options;

            _dbContext = new MyDbContext(options);

            // Configuration d'AutoMapper
            var config = new MapperConfiguration(cfg =>
            {
                cfg.CreateMap<Etudiant, EtudiantDTO>();
            });
            _mapper = config.CreateMapper();

            // Initialize mocked UserManager
            _mockUserManager = GetMockUserManager();
            _controller = new EtudiantController(_dbContext, _mapper, _mockUserManager.Object);
        }

        /// <summary>
        /// Méthode de Test qui s'occope de tester le fait que la méthode GetAllEtudiantAsync du 
        /// EtudiantController retourne une objet de type List<Etudiant>, et que cette liste soit vide.
        /// </summary>
        /// <returns></returns>
        [Fact]
        public async Task GetAllEtudiantsAsyncShouldReturnOk()
        {
            var resultat =  await _controller.GetAllEtudiantAsync();
            var okResult = Assert.IsType<OkObjectResult>(resultat);
            var etudiants = Assert.IsAssignableFrom<List<Etudiant>>(okResult.Value);

            Assert.True(etudiants.Count == 0);
        }

        /// <summary>
        /// Méthode de Test qui s'occope de tester le fait que la méthode PostEtudiant du controleur
        /// EtudiantController fonctionne correctement
        /// </summary>
        /// <returns></returns>
        [Fact]
        public async Task PostEtudiantShouldAjouter()
        {
            Assert.Null(await _dbContext.Etudiants.FindAsync(1));

            var etudiant = new Etudiant { Id = 1, Nom = "Juan LaCruz", UtilisateurId = new IdentityUser("Charbon-eau").Id };
            var resultat = await _controller.PostEtudiantAsync(etudiant);

            var createdResult = Assert.IsType<CreatedAtActionResult>(resultat.Result);
            var addedEtudiant = await _dbContext.Etudiants.FindAsync(1);

            Assert.NotNull(addedEtudiant); 
            Assert.Equal("Juan LaCruz", addedEtudiant.Nom); 
        }

        private void Dispose()
        {
            // Nettoyage de la base de données après chaque test
            _dbContext.Database.EnsureDeleted();
            _dbContext.Dispose();
        }

        [Fact]
        public async Task DeleteEtudiantShouldRemoveEtudiant()
        {
            // Arrange
            var identityUser = new IdentityUser("TestUtilisateur");
            await _dbContext.Users.AddAsync(identityUser);
            await _dbContext.SaveChangesAsync();

            var etudiant = new Etudiant
            {
                Id = 1,
                Nom = "Test Etudiant",
                UtilisateurId = identityUser.Id
            };
            _dbContext.Etudiants.Add(etudiant);
            await _dbContext.SaveChangesAsync();

            // Act
            var result = await _controller.DeleteEtudiantAsync(1);

            // Assert
            Assert.IsType<NoContentResult>(result);
            var deletedEtudiant = await _dbContext.Etudiants.FindAsync(etudiant.Id);
            Assert.Null(deletedEtudiant);
        }

        [Fact]
        public async Task DeleteEtudiantShouldReturnNotFoundIfEtudiantDoesNotExist()
        {
            // Arrange
            int nonExistentId = 999;

            // Act
            var result = await _controller.DeleteEtudiantAsync(nonExistentId);

            // Assert
            var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal("Aucun étudiant trouvé avec cet ID.", notFoundResult.Value);
        }
    }
}
