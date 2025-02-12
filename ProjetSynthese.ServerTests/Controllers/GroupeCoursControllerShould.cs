using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using ProjetSynthese.Server;
using ProjetSynthese.Server.Controllers;
using ProjetSynthese.Server.Migrations;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.Login;
using ProjetSynthese.Server.Models.Reponse;
using System.Security.Claims;

namespace ProjetSynthese.ServerTests.Controllers
{
    public class GroupeCoursControllerShould
    {
        private  GroupeCoursController _groupeCoursController;
        private  MyDbContext _context;
        private readonly Mock<UserManager<IdentityUser>> _mockUserManager;
        private readonly Mock<UserManager<IdentityUser>> _mockUserManagerNonAuthentifie;

        public GroupeCoursControllerShould()
        {
            //Config de la base de donnee
            var options = new DbContextOptionsBuilder<MyDbContext>()
                .UseInMemoryDatabase("TestDatabase")
                .Options;
            _context = new MyDbContext(options);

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

            _mockUserManagerNonAuthentifie = new Mock<UserManager<IdentityUser>>(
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

            // Mock le retour d'un utilisateur non authentifié (aucun utilisateur trouvé)
            _mockUserManagerNonAuthentifie.Setup(u => u.GetUserAsync(It.IsAny<ClaimsPrincipal>()))
                .ReturnsAsync((IdentityUser)null);

            // Appeler la méthode Seed en utilisant le DbContext
            Seed().Wait();

            // Configurer le contrôleur
            _groupeCoursController = new GroupeCoursController(context: _context, userManager: _mockUserManager.Object);
        }

        [Fact]
        public async Task Task_GetAllGroupeCoursAsync()
        {
            //recuperer le nombre de groupe dans la base de donner actuellement
            var nombre_de_groupe = _context.LsGroupeCours.Count();

            //executer la methode
            var result = await _groupeCoursController.GetAllGroupeCoursAsync();

            //assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var groupes = Assert.IsAssignableFrom<IEnumerable<GroupeCours>>(okResult.Value);
            Assert.Equal(nombre_de_groupe, groupes.Count());
        }

        [Fact]
        public async Task Task_GetGroupeCoursAsync() {
            //recuperer le premier groupe
            var groupe_test = _context.LsGroupeCours.FirstOrDefault();
            Assert.NotNull(groupe_test);

            //faire ma requete
            var result = await _groupeCoursController.GetGroupeCoursAsync(groupe_test.Id);

            //assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var groupe = Assert.IsAssignableFrom<GroupeCours>(okResult.Value);
            Assert.Equal(groupe_test.Id, groupe.Id);   
        }

        //[Fact]
        //public async Task Task_CreerGroupe()
        //{
        //    // Rechercher un utilisateur connu existant
        //    var user = await _context.Users.FirstOrDefaultAsync(u => u.UserName.Length == 5);
        //    Assert.NotNull(user); // Vérifiez que cet utilisateur existe

        //    // Simuler la connexion de cet utilisateur
        //    var claimsPrincipal = new ClaimsPrincipal(
        //        new ClaimsIdentity(new[]
        //        {
        //    new Claim(ClaimTypes.NameIdentifier, user.Id), // Utiliser l'ID de l'utilisateur existant
        //    new Claim(ClaimTypes.Role, "Enseignant") // Rôle correspondant
        //        })
        //    );
        //    _groupeCoursController.ControllerContext = new ControllerContext
        //    {
        //        HttpContext = new DefaultHttpContext { User = claimsPrincipal }
        //    };

        //    // Rechercher l'enseignant correspondant à cet utilisateur
        //    var enseignant = await _context.Enseignants.FirstOrDefaultAsync(e => e.UtilisateurId == user.Id);
        //    Assert.NotNull(enseignant); // Vérifiez que l'enseignant existe

        //    // Créer un groupe pour le test
        //    var groupe = new GroupeCours { Lien = "testCode", Nom = "Groupe Test" };

        //    // Appeler la méthode
        //    var result = await _groupeCoursController.CreerGroupe(groupe);

        //    // Vérifier les résultats
        //    var okResult = Assert.IsType<OkObjectResult>(result);
        //    var groupeRetourne = Assert.IsAssignableFrom<GroupeCours>(okResult.Value);

        //    Assert.Equal(groupe.Lien, groupeRetourne.Lien);
        //    Assert.Equal(groupe.Nom, groupeRetourne.Nom);
        //    Assert.Equal(enseignant.Id, groupeRetourne.EnseignantId);
        //}


        //DATABASE
        //Je reutilise le code de InitialiseurDB.seed
        private async Task Seed()
        {
            //if (!_context.Users.Any())
            //{
            //    var userManager = new UserManager<IdentityUser>(new UserStore<IdentityUser>(_context), null, null, null, null, null, null, null, null);
            //    var roleManager = new RoleManager<IdentityRole>(new RoleStore<IdentityRole>(_context), null, null, null, null);
            //    await roleManager.CreateAsync(new IdentityRole("Admin"));
            //    await roleManager.CreateAsync(new IdentityRole("Etudiant"));
            //    await roleManager.CreateAsync(new IdentityRole("Enseignant"));
            //    foreach (var us in InitialiseurBD.users)
            //    {
            //        us.EmailConfirmed = true;
            //        await userManager.CreateAsync(us, "Password1!");
            //        if (us.UserName.Length == 7)
            //        {
            //            await userManager.AddToRoleAsync(us, "Etudiant");
            //        }
            //        else if (us.UserName.Length == 5)
            //        {
            //            await userManager.AddToRoleAsync(us, "Enseignant");
            //        }
            //    }
            //    IdentityUser user = await userManager.FindByEmailAsync("82748@CEGEPOUTAOUAIS.QC.CA");
            //    await userManager.AddToRoleAsync(user, "Admin");
            //}
            if (!_context.Etudiants.Any())
            {
                foreach (var etudiant in InitialiseurBD._etudiants)
                {
                    _context.Attach(etudiant.utilisateur);
                    _context.Etudiants.Add(etudiant);
                }
                _context.SaveChanges();
            }
            if (!_context.Enseignants.Any())
            {
                foreach (var enseignant in InitialiseurBD._enseignants)
                {
                    _context.Attach(enseignant.utilisateur);
                    _context.Enseignants.Add(enseignant);
                }
                _context.SaveChanges();
            }
            if (!_context.LsGroupeCours.Any())
            {
                for (int i = 0; i < InitialiseurBD._groupeCours.Count; i++)
                {
                    InitialiseurBD._groupeCours[i].Enseignant = InitialiseurBD._enseignants[i % InitialiseurBD._enseignants.Count];
                    int etudiantCount = 5;
                    InitialiseurBD._groupeCours[i].Etudiants = new List<Etudiant>();
                    for (int j = 0; j < etudiantCount; j++)
                    {
                        int etudiantIndex = (i * etudiantCount + j) % InitialiseurBD._etudiants.Count;
                        InitialiseurBD._groupeCours[i].Etudiants?.Add(InitialiseurBD._etudiants[etudiantIndex]);
                    }
                }
                _context.LsGroupeCours.AddRange(InitialiseurBD._groupeCours);
                _context.SaveChanges();
            }
            if (!_context.Activities.Any())
            {
                for (int i = 0; i < InitialiseurBD._activites.Count; i++)
                {
                    InitialiseurBD._activites[i].GroupeCours = InitialiseurBD._groupeCours[i % InitialiseurBD._groupeCours.Count];
                }
                _context.Activities.AddRange(InitialiseurBD.NomActiviteDict.Values);
                _context.SaveChanges();
            }
            if (!_context.Notifications.Any())
            {
                for (int i = 0; i < InitialiseurBD._notifications.Count; i++)
                {
                    InitialiseurBD._notifications[i].Activite = InitialiseurBD._activites[i % InitialiseurBD._activites.Count];
                    if (i % 2 == 0) 
                    {
                        var etudiant = InitialiseurBD._etudiants[i % InitialiseurBD._etudiants.Count];
                        InitialiseurBD._notifications[i].Etudiant = etudiant;
                    }
                    else 
                    {
                        var enseignant = InitialiseurBD._enseignants[i % InitialiseurBD._enseignants.Count];
                        InitialiseurBD._notifications[i].Enseignant = enseignant;
                    }
                }
                _context.Notifications.AddRange(InitialiseurBD._notifications);
                _context.SaveChanges();
            }
            if (!_context.RappelsActivite.Any())
            {
                for (int i = 0; i < InitialiseurBD._rappelActivites.Count; i++)
                {
                    InitialiseurBD._rappelActivites[i].Activite = InitialiseurBD._activites[i % InitialiseurBD._activites.Count];
                    InitialiseurBD._rappelActivites[i].Utilisateur = InitialiseurBD._etudiants[i % InitialiseurBD._etudiants.Count];
                }
                _context.RappelsActivite.AddRange(InitialiseurBD._rappelActivites);
                _context.SaveChanges();
            }
            if (!_context.Exercices.Any())
            {
                _context.Exercices.AddRange(InitialiseurBD.TitreExerciceDict.Values);
                _context.SaveChanges();
            }
            if (!_context.Questions.Any())
            {
                _context.Questions.AddRange(InitialiseurBD.EnonceQuestionDict.Values);
                _context.SaveChanges();
            }
            if (!_context.Reponses.Any())
            {
                _context.Reponses.AddRange(InitialiseurBD._reponsesChoix);
                _context.Reponses.AddRange(InitialiseurBD._reponsesDeroulant);
                _context.Reponses.AddRange(InitialiseurBD._reponsesNumerique);
                _context.Reponses.AddRange(InitialiseurBD._reponsesTroue);
                _context.SaveChanges();
            }
            if (!_context.Variables.Any())
            {
                _context.Variables.AddRange(InitialiseurBD._variables);
                _context.SaveChanges();
            }
            if (!_context.Unites.Any())
            {
                _context.Unites.AddRange(InitialiseurBD._unite);
                _context.SaveChanges();
            }
        }

    }
}
