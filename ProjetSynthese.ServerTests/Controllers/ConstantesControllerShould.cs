using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using ProjetSynthese.Server;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Models;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Xunit;

namespace ProjetSynthese.Tests.Controllers
{
    public class ConstantesControllerShould
    {
        private readonly MyDbContext _context;
        private readonly ConstantesController _controller;

        public ConstantesControllerShould()
        {
            // Configuration de la base de données InMemory
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase(databaseName: "TestDatabase_" + System.Guid.NewGuid()) // Unique DB per test
                .Options;

            _context = new MyDbContext(options);

            // Ajouter des données de test
            _context.Variables.AddRange(new List<Variable>
            {
                new Variable { Id = 1, Nom = "Gravité", Max = 9.81f, IsConstant = true },
                new Variable { Id = 2, Nom = "Pression", Max = 1013.25f, IsConstant = true }
            });
            _context.SaveChanges();

            // Simuler un utilisateur authentifié
            var user = new ClaimsPrincipal(new ClaimsIdentity(new Claim[]
            {
                new Claim(ClaimTypes.Name, "testuser"),
                new Claim(ClaimTypes.Role, "Enseignant")
            }, "mock"));

            // Configurer le contrôleur
            _controller = new ConstantesController(_context);
            _controller.ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext { User = user }
            };
        }

        [Fact]
        public async Task GetConstantes_ReturnsOkResult_WithListOfConstantes()
        {
            // Act
            var result = await _controller.GetConstantes();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result); // Vérifie que le résultat est 200 OK
            var json = JsonConvert.SerializeObject(okResult.Value); // Sérialiser le résultat en JSON
            var constantes = JArray.Parse(json); // Convertir en JArray pour manipulation

            // Vérifiez que la liste contient 2 constantes
            Assert.Equal(2, constantes.Count);

            // Vérifiez les propriétés de la première constante
            Assert.Equal(1, constantes[0]["Id"].Value<int>());
            Assert.Equal("Gravité", constantes[0]["Nom"].Value<string>());
            Assert.Equal(9.81f, constantes[0]["Max"].Value<float>());

            // Vérifiez les propriétés de la deuxième constante
            Assert.Equal(2, constantes[1]["Id"].Value<int>());
            Assert.Equal("Pression", constantes[1]["Nom"].Value<string>());
            Assert.Equal(1013.25f, constantes[1]["Max"].Value<float>());
        }
    }
}
