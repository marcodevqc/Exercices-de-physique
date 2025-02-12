using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Models.Question;
using ProjetSynthese.Server;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ProjetSynthese.Server.Models.Reponse;
using ProjetSynthese.Server.Models;
using Microsoft.Extensions.Options;
using AutoMapper;
using Microsoft.AspNetCore.Identity;
using ProjetSynthese.Server.Models.DTOs;
using Microsoft.Extensions.Logging;
using System.Security.Claims;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class QuestionControllerShould
    {
        private readonly MyDbContext _context;
        private readonly IMapper _mapper;
        private readonly QuestionController _questionController;
        private readonly Mock<UserManager<IdentityUser>> _mockUserManager;



        public QuestionControllerShould()
        {
            // Constructeur pris des tests de Gabriel Tremblay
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
                cfg.CreateMap<QuestionChoix, QuestionDto>();
                cfg.CreateMap<Indice, IndiceDto>();
            });
            _mapper = config.CreateMapper();


            var questions = new List<QuestionBase>
            {
                new QuestionChoix { Id = 1, Enonce = "Question 1", ExerciceId = 1 },
                new QuestionNumerique { Id = 2, Enonce = "Question 2", ExerciceId = 1 }
            }.AsQueryable();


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

            // Création de l'instance du contrôleur
            _questionController = new QuestionController(_mockUserManager.Object, _context, _mapper);
        }

        [Fact]
        public async Task GetListOfQuestions_WhenQuestionsExist()
        {
            _context.Questions.AddRange(new List<QuestionBase>
            {
                new QuestionChoix { Id = 1, Enonce = "Question 1", ExerciceId = 1 },
                new QuestionNumerique { Id = 2, Enonce = "Question 2", ExerciceId = 1 }
            });
            await _context.SaveChangesAsync();

            var result = await _questionController.GetListQuestionsAsync();

            var okResult = Assert.IsType<OkObjectResult>(result);
            var questions = Assert.IsType<List<QuestionBase>>(okResult.Value);
            Assert.Equal(2, questions.Count);
        }

        [Fact]
        public async Task ReturnNotFound_WhenNoQuestionsExist()
        {
            _context.Questions.RemoveRange(_context.Questions);
            await _context.SaveChangesAsync();

            var result = await _questionController.GetListQuestionsAsync();

            var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal("Aucune question trouvée.", notFoundResult.Value);
        }

        [Fact]
        public async Task ReturnServerError_WhenExceptionOccurs()
        {
            var controllerWithNullContext = new QuestionController(_mockUserManager.Object, null, _mapper);

            var result = await controllerWithNullContext.GetListQuestionsAsync();

            var statusCodeResult = Assert.IsType<ObjectResult>(result);
            Assert.Equal(500, statusCodeResult.StatusCode);
        }

        [Fact]
        public async Task ReturnCreated_WhenQuestionIsAddedSuccessfully()
        {
            var newQuestion = new QuestionChoix { Id = 1, Enonce = "Nouvelle question", ExerciceId = 1 };

            var result = await _questionController.AjouterQuestionAsync(newQuestion);

            var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);

            var question = Assert.IsType<QuestionChoix>(createdResult.Value); 

            Assert.Equal(newQuestion.Id, question.Id);
            Assert.Equal("Nouvelle question", question.Enonce);
        }



        [Fact]
        public async Task ReturnConflict_WhenQuestionWithSameIdExists()
        {
            var existingQuestion = new QuestionChoix { Id = 1, Enonce = "Question existante", ExerciceId = 1 };
            _context.Questions.Add(existingQuestion);
            await _context.SaveChangesAsync();

            var newQuestion = new QuestionChoix { Id = 1, Enonce = "Nouvelle question", ExerciceId = 1 };

            var result = await _questionController.AjouterQuestionAsync(newQuestion);

            var conflictResult = Assert.IsType<ConflictObjectResult>(result.Result);

            Assert.Equal("Une question avec cet ID existe déjà.", conflictResult.Value);
        }



    }

}


