using Microsoft.AspNetCore.Identity;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.DTOs;
using ProjetSynthese.Server.Models.Question;
using Xunit;

namespace ProjetSynthese.ServerTests
{
    public class EnseignantControllerShould
    {
        private readonly EnseignantController _controller;
        private readonly MyDbContext _context;
        private readonly IMapper _mapper;
        private readonly UserManager<IdentityUser> _userManager;

        public EnseignantControllerShould()
        {
            // Créer un DbContext In-Memory pour les tests
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            _context = new MyDbContext(options);

            // Configuration d'AutoMapper
            var config = new MapperConfiguration(cfg =>
            {
                cfg.CreateMap<Enseignant, EnseignantDto>();
            });
            _mapper = config.CreateMapper();

            // Ajouter le contrôleur en lui passant le DbContext
            _controller = new EnseignantController(_context, _userManager, _mapper);
        }

        /// <summary>
        /// @author Anthony Haspect 
        /// regarde si tout les enseignant sont retourner
        /// </summary>
        /// <returns></returns>
        [Fact]
        public async Task GetAllEnseignantsSuccessfully()
        {
            // Arrange
            var enseignant1 = new Enseignant { Id = 1, Nom = "Enseignant 1", Prenom = "Prenom 1", UtilisateurId = "utilisateur1", NoEnseignant = "123456" };
            var enseignant2 = new Enseignant { Id = 2, Nom = "Enseignant 2", Prenom = "Prenom 2", UtilisateurId = "utilisateur2", NoEnseignant = "654321" };

            _context.Enseignants.AddRange(enseignant1, enseignant2);
            await _context.SaveChangesAsync();

            // Act
            var result = await _controller.GetAllEnseignantsAsync();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            Assert.Equal(200, okResult.StatusCode);
            var enseignants = Assert.IsAssignableFrom<IEnumerable<Enseignant>>(okResult.Value);
            Assert.Equal(2, enseignants.Count());
        }

        /*
         * Test pour la méthode qui supprime un enseignant de la base de données.
         */

        /*
        [Fact]
        public async Task DeleteEnseignant_ReturnsNoContent_WhenEnseignantExists()
        {
            // Arrange
            var enseignantId = 1;
            var utilisateurId = "test-utilisateur-id";

            // Créer l'enseignant
            var enseignant = new Enseignant
            {
                Id = enseignantId,
                Nom = "Test",
                Prenom = "Enseignant",
                UtilisateurId = utilisateurId,
                NoEnseignant = "123456"
            };

            // Ajouter l'enseignant à la base de données
            _context.Enseignants.Add(enseignant);
            await _context.SaveChangesAsync();

            // Act
            var result = await _controller.DeleteEnseignantAsync(enseignantId);

            // Assert
            var actionResult = Assert.IsType<NoContentResult>(result);
            Assert.Equal(204, actionResult.StatusCode); // Vérifier le code HTTP 204 NoContent
        }

        */

        /*
         * Test pour la méthode qui supprime un enseignant de la base de données si l'id de l'enseignant n'existe pas.
         */

        /*
        [Fact]
        public async Task DeleteEnseignant_ReturnsNotFound_WhenEnseignantDoesNotExist()
        {
            // Arrange
            var enseignantId = 1;

            // Act
            var result = await _controller.DeleteEnseignantAsync(enseignantId);

            // Assert
            var actionResult = Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal(404, actionResult.StatusCode); // Vérifier le code HTTP 404 NotFound
            Assert.Equal("Aucun enseignant trouvé avec cet ID.", actionResult.Value); // Vérifier le message
        }
        */
    }
}
