using Microsoft.AspNetCore.Hosting;
using Moq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ProjetSynthese.ServerTests.Services
{
    public class ImageExtractionServiceShould
    {
        private readonly Mock<IWebHostEnvironment> _mockEnvironment;
        private readonly ImageExtractionService _service;

        public ImageExtractionServiceShould()
        {
            _mockEnvironment = new Mock<IWebHostEnvironment>();
            _mockEnvironment.Setup(x => x.WebRootPath).Returns("wwwroot");
            _service = new ImageExtractionService(_mockEnvironment.Object);
        }

        /// <summary>
        /// Vérifie que le HTML reste inchangé lorsqu'il ne contient pas d'images
        /// </summary>
        [Fact]
        public async Task ReturnUnchangedHtmlWhenNoImages()
        {
            var html = "<p>Test content</p>";
            var result = await _service.ExtractImages(html);
            Assert.Equal(html, result);
        }

        /// <summary>
        /// Vérifie l'extraction et le stockage d'une image en base64, ainsi que la mise à jour du HTML avec le nouveau chemin
        /// </summary>
        [Fact]
        public async Task ExtractBase64Image()
        {
            var tempPath = Path.Combine(Path.GetTempPath(), "wwwroot", "images", "uploads");
            Directory.CreateDirectory(tempPath);
            _mockEnvironment.Setup(x => x.WebRootPath).Returns(Path.Combine(Path.GetTempPath(), "wwwroot"));

            var base64Image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
            var html = $"<img src=\"{base64Image}\" />";

            var result = await _service.ExtractImages(html);

            Assert.Contains("images/uploads/", result);
            Assert.Contains("class=\"imagespop\"", result);

            Directory.Delete(Path.Combine(Path.GetTempPath(), "wwwroot"), true);
        }

        /// <summary>
        /// Vérifie que l'extraction des balises img du HTML fonctionne correctement
        /// </summary>
        [Fact]
        public void ExtractImgTagsCorrectly()
        {
            var html = "<img src='test1.jpg'/><p>Text</p><img src='test2.jpg'/>";
            var tags = ImageExtractionService.GetImgTags(html);

            Assert.Equal(2, tags.Count);
            Assert.Contains("<img src='test1.jpg'/>", tags);
        }

        /// <summary>
        /// Vérifie que les images qui ne sont pas en base64 sont ignorées
        /// </summary>
        [Fact]
        public async Task SkipNonBase64Images()
        {
            var html = "<img src='/images/existing.jpg' />";
            var result = await _service.ExtractImages(html);
            Assert.Equal(html, result);
        }
    }
}
