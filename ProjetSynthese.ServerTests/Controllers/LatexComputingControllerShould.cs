using Castle.Core.Configuration;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Moq;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class LatexComputingControllerShould
    {
        private readonly LatexComputingController _controller;
        private readonly Mock<LatexService> _mockLatexService;

        public LatexComputingControllerShould()
        {
            var configBuilder = new ConfigurationBuilder()
            .AddJsonFile("appsettings.json", optional: true, reloadOnChange: true)
            .AddEnvironmentVariables();

            var mockHostEnvironment = new Mock<IHostEnvironment>();
            mockHostEnvironment.Setup(env => env.ContentRootPath).Returns("..\\..\\..\\..\\ProjetSynthese.Server");
            var _env = mockHostEnvironment.Object;

            // Configure LatexService
            _mockLatexService = new Mock<LatexService>(configBuilder.Build(), _env);
            _controller = new LatexComputingController(_mockLatexService.Object);
        }

        [Fact]
        public async Task CalculateLatex_RetourneContent_QuandJsonValide()
        {
            // Arrange
            var expectedOutput = 12f;
            // Mock le retour
            _mockLatexService.Setup(service => service.CalculateLatexFromJson(It.IsAny<string>()))
                .ReturnsAsync(expectedOutput);

            // Act
            var result = await _controller.CalculateLatex("{ \"Expression\": \"\\\\sqrt{\\\\frac{v^2}{g}}\", \"Symboles\": { \"v\": 20, \"g\": 9.81 } }");

            // Assert
            var contentResult = Assert.IsType<ContentResult>(result);
            Assert.Equal(expectedOutput.ToString(), contentResult.Content);
        }

        [Fact]
        public async Task CalculateLatex_RetourneBadRequest_QuandJsonInvalide()
        {
            // Arrange
            var expectedOutput = 13f;
            // Mock le retour
            _mockLatexService.Setup(service => service.CalculateLatexFromJson(It.IsAny<string>()))
                .ReturnsAsync(expectedOutput);

            // Act
            var result = await _controller.CalculateLatex(" \"Expression\": \"\\\\sqrt{\\\\frac{v^2}{g}}\" }");

            // Assert
            var contentResult = Assert.IsType<BadRequestObjectResult>(result);
            Assert.StartsWith("Exception:", contentResult.Value?.ToString());
        }

        [Fact]
        public async Task CalculateLatex_RetourneBadRequest_QuandArgumentJsonInvalide()
        {
            // Arrange
            var expectedOutput = 14f;
            // Mock le retour
            _mockLatexService.Setup(service => service.CalculateLatexFromJson(It.IsAny<string>()))
                .ReturnsAsync(expectedOutput);

            // Act
            var result = await _controller.CalculateLatex("{ \"asdfa\": \"\\\\sqrt{\\\\frac{v^2}{g}}\", \"Symboles\": { \"v\": 20, \"g\": 9.81 } }");

            // Assert
            var contentResult = Assert.IsType<BadRequestObjectResult>(result);
            Assert.StartsWith("Exception:", contentResult.Value?.ToString());
        }
    }
}