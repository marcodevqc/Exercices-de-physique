using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Any;
using ProjetSynthese.Server.Models;

namespace ProjetSynthese.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class GroupeCoursController : Controller
    {
        private readonly MyDbContext _context;
        private readonly UserManager<IdentityUser> _userManager;

        public GroupeCoursController(UserManager<IdentityUser> userManager, MyDbContext context)
        {
            _context = context;
            _userManager = userManager;
        }

        /**
         * Permet de récupérer une liste de tous les groupes de cours.
         * 
         * Cette méthode retourne une liste de groupes de cours, incluant leurs étudiants associés
         * et leurs activités respectives. Les données sont récupérées à partir de la base de données,
         * 
         * @return Une réponse HTTP 200 contenant la liste des groupes de cours avec leurs étudiants et activités.
         */
        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetAllGroupeCoursAsync()
        {
            try
            {
                // Récupération des groupes de cours avec les étudiants et activités associées
                var groupeCoursList = await _context.LsGroupeCours
                    .Include(gc => gc.Etudiants) // Inclusion des étudiants associés
                    .Include(gc => gc.Activities) // Inclusion des activités associées
                    .ThenInclude(a => a.Exercices) // Inclure les exercices dans les activités
                    .ThenInclude(e => e.Questions) // Inclure les questions dans les exercices
                    .ToListAsync();

                if (!groupeCoursList.Any())
                {
                    return NotFound("Aucun groupe de cours trouvé.");
                }

                // Retourne la liste brute des groupes de cours en réponse HTTP 200
                return Ok(groupeCoursList);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Une erreur est survenue lors de l'accès aux groupes de cours. Détails: " + ex.Message);
            }
        }

        /**
         * Permet de récupérer un groupe de cours spécifique par son identifiant.
         * 
         * Cette méthode recherche un groupe de cours dans la base de données,
         * incluant les étudiants et activités associés. Si le groupe de cours n'est pas trouvé,
         * elle retourne une réponse 404 NotFound. 
         * 
         * @param id L'identifiant du groupe de cours à récupérer.
         * @return Une réponse HTTP 200 contenant le groupe de cours demandé
         */
        [Authorize]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetGroupeCoursAsync(int id)
        {
            try
            {
                GroupeCours groupeCours;

                IdentityUser user = await _userManager.GetUserAsync(User);
                if (await _userManager.IsInRoleAsync(user, "Admin") || await _userManager.IsInRoleAsync(user, "Enseignant"))
                {
                    groupeCours = await _context.LsGroupeCours
                        .Include(gc => gc.Etudiants)
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Auteur)
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Exercices)
                                .ThenInclude(e => e.Auteur)
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Exercices)
                                .ThenInclude(e => e.Questions)
                        // si Admin ou Enseignant le retour contien plus d'informations
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Exercices)
                                .ThenInclude(e => e.ExercicesInstance)
                                    .ThenInclude(ei => ei.ReponsesUtilisateur)
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Exercices)
                                .ThenInclude(e => e.Variables)

                        .FirstOrDefaultAsync(gc => gc.Id == id);

                    // set des valeurs qui peuvent boucler le json a null
                    foreach (var activite in groupeCours.Activities)
                    {
                        foreach (var exercice in activite.Exercices)
                        {
                            foreach (var exercicesInstance in exercice.ExercicesInstance)
                            {
                                exercicesInstance.Exercice = null;
                                exercicesInstance.Utilisateur = null;
                            }
                        }
                    }
                }
                else
                {
                    groupeCours = await _context.LsGroupeCours
                        .Include(gc => gc.Etudiants)
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Auteur)
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Exercices)
                                .ThenInclude(e => e.Auteur)
                        .Include(gc => gc.Activities)
                            .ThenInclude(a => a.Exercices)
                                .ThenInclude(e => e.Questions)
                        .FirstOrDefaultAsync(gc => gc.Id == id);
                }

                if (groupeCours == null)
                {
                    return NotFound("Groupe de cours non trouvé.");
                }

                // Réattribution des numéros d'activités
                await ReassignerNumerosActivites(groupeCours.Id);
                return Ok(groupeCours);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Une erreur est survenue lors de l'accès au groupe de cours. Détails: " + ex.Message);
            }
        }

        /** Permet d'ajouter un élève au groupe de cours */
        [Authorize(Roles = "Etudiant")]
        [HttpPut("rejoindre/{code}")]
        public async Task<IActionResult> RejoindreGroupe(string code)
        {
            try
            {
                // Récupérer l'utilisateur connecté
                var user = await _userManager.GetUserAsync(User);
                if (user == null)
                {
                    return Unauthorized("Utilisateur non connecté ou session invalide.");
                }

                GroupeCours groupeCours = await _context.LsGroupeCours.Include(gc => gc.Etudiants).FirstOrDefaultAsync(g => g.Lien == code && g.Archiver == false);
                Etudiant etudiant = await _context.Etudiants.FirstOrDefaultAsync(e => e.UtilisateurId == user.Id);

                //ceci c'est si le groupe n'existe pas
                if (groupeCours == null)
                {
                    return NotFound();
                }

                if (groupeCours.Etudiants == null) {
                    groupeCours.Etudiants = new List<Etudiant>();
                }

                //ceci c'est si l'etudiant est deja dans le groupe
                if (groupeCours.Etudiants.Contains(etudiant))
                {
                    //envoyer le bon message si l'etudiant est bloquer ou pas
                    if (groupeCours.EtudiantIdBloquer == null) 
                    {//aucune etudiant est bloquer 
                        //j'evite une erreur en fesant se if
                        return Conflict("L'etudiant est deja dans le groupe.");
                    }
                    if (!groupeCours.EtudiantIdBloquer.Contains(etudiant.Id))
                    {//l'etudiant est pas bloquer
                        return Conflict("L'etudiant est deja dans le groupe.");
                    }
                    else {
                        return BadRequest("L'etudiant a ete bloquer par l'enseignant. IL ne peut pas rejoindre le groupe.");
                    }
                }

                groupeCours.Etudiants.Add(etudiant);
                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Une erreur est survenue lors de l'ajout du groupe cours : " + ex.Message);
            }

        }

        /** Permet d'enlever un groupe de cours */
        [Authorize(Roles = "Enseignant,Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> SupprimerGroupe(int id)
        { //TODO: verifier que c'est un eneignant qui fait une suppression ou un admin
            try
            {
                var groupeCours = await _context.LsGroupeCours.FindAsync(id);
                if (groupeCours == null)
                {
                    return NotFound();
                }

                _context.LsGroupeCours.Remove(groupeCours);
                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Une erreur est survenue lors de la suppression du groupe cour.");
            }
        }

        /** Permet de récupérer la liste des groupes d'un élève */
        [Authorize(Roles = "Etudiant")]
        [HttpGet("etudiant")]
        public async Task<IActionResult> GetGroupesDeEtudiantAsync()
        {
            try
            {
                // Récupérer l'utilisateur connecté
                var user = await _userManager.GetUserAsync(User);
                if (user == null)
                {
                    return Unauthorized("Utilisateur non connecté ou session invalide.");
                }

                var etudiant = await _context.Etudiants.FirstOrDefaultAsync(e => e.UtilisateurId == user.Id);
                if (etudiant == null)
                {
                    return NotFound("Étudiant introuvable pour cet utilisateur.");
                }

                // Charger les groupes
                var groupes = await _context.LsGroupeCours
                .Where(groupe => groupe.Etudiants.Any(e => e.Id == etudiant.Id))
                .Where(groupe => groupe.Archiver == false)
                .Include(groupe => groupe.Activities) // Inclure les activités
                    .ThenInclude(activite => activite.Exercices) // Exercices dans activités
                    .ThenInclude(exercice => exercice.Questions) // Questions dans exercices
                .ToListAsync();

                return Ok(groupes);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erreur interne : {ex.Message}");
            }
        }

        /// <summary>
        /// 
        /// </summary>
        /// <returns></returns>
        [Authorize(Roles = "Enseignant")]
        [HttpGet("enseignant")]
        public async Task<IActionResult> GetGroupesDeEnseignantAsync()
        {
            try
            {
                // Récupérer l'utilisateur connecté
                var user = await _userManager.GetUserAsync(User);
                if (user == null)
                {
                    return Unauthorized("Utilisateur non connecté ou session invalide.");
                }

                var enseignant = await _context.Enseignants.FirstOrDefaultAsync(e => e.UtilisateurId == user.Id);
                if (enseignant == null)
                {
                    return NotFound("Enseignant introuvable pour cet utilisateur.");
                }

                // Charger les groupes
                var groupes = await _context.LsGroupeCours
                .Where(groupe => groupe.Enseignant.Id == enseignant.Id)
                .Include(groupe => groupe.Activities) // Inclure les activités
                .Include(groupe => groupe.Etudiants)
                .ToListAsync();

                return Ok(groupes);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erreur interne : {ex.Message}");
            }
   
        }

        /** Genere un nouveau code en verifiant que le code est valide */
        [HttpGet("newCode")]
        public async Task<IActionResult> GenererCodeInvitation() {
            //chercher le code generer
            string code = CreationCode();

            //Le code est enfin pret
            return Ok(code);
        }

        /** Ajoute un groupe dans la base de donnee */
        [Authorize(Roles = "Admin,Enseignant")]
        [HttpPost]
        public async Task<IActionResult> CreerGroupe(GroupeCours groupeCours) {
            //validation
            if (!ModelState.IsValid) {
                return BadRequest(ModelState);
            }
            
            try
            {
                groupeCours.Id = 0; //On ne dois pas gerer les ID, c'est la base de donnee qui sens occupe

                //recuperer l'id de l'enseignant
                var user = await _userManager.GetUserAsync(User);
                if (user == null)
                {
                    return Unauthorized("Utilisateur non connecté ou session invalide.");
                }

                var enseignant = await _context.Enseignants.FirstOrDefaultAsync(e => e.UtilisateurId == user.Id);
                if (enseignant == null)
                {
                    return NotFound("Enseignant introuvable pour cet utilisateur.");
                }
                groupeCours.EnseignantId = enseignant.Id;
                groupeCours.Enseignant = enseignant;

                _context.LsGroupeCours.Add(groupeCours);
                await _context.SaveChangesAsync();

                //recuperer l'id du dernier groupe creer
                var lastGroup = _context.LsGroupeCours.OrderByDescending(gc => gc.Id).First();

                return Ok(lastGroup);
            }
            catch (Exception ex) {
                return StatusCode(500, "Une erreur est survenue lors de l'ajout du groupe dans la base de donnée: " + ex);
            }
        }

        /** Modifie un groupe dans la base de donnee */
        [Authorize(Roles = "Admin,Enseignant")]
        [HttpPut("{id}")]
        public async Task<IActionResult> ModifierGroupe(int id, GroupeCours groupeCours) {
            //validation
            if (!ModelState.IsValid) {
                BadRequest(ModelState);
            }
            
            try
            {
                //s'assurer qu'on modifie le bon groupe
                if (id != groupeCours.Id) { return StatusCode(500, "Une erreur dans les donnees à été détecté."); } //Comme je ne peut pas savoir qu'elle id est le bon, je ne vais pas prendre de chance. 
                                                                                                                    //Je ne fait pas confiance au client.
                                                                                                                    //retrouver le groupe dans la base de donnee et le modifier
                var groupeToUpdate = _context.LsGroupeCours.FirstOrDefault(gc => gc.Id == id);
                groupeToUpdate.Nom = groupeCours.Nom;
                groupeToUpdate.Lien = groupeCours.Lien;
                groupeToUpdate.SN = groupeCours.SN;
                groupeToUpdate.Campus = groupeCours.Campus;
                groupeToUpdate.Numgroupe = groupeCours.Numgroupe;
                await _context.SaveChangesAsync();

                //return
                return Ok(groupeToUpdate);
            }
            catch (Exception ex) {
                return StatusCode(500, "Une erreur est survenue lors de la modification du groupe dans la base de donnée: " + ex);
            }
        }

        /** Archive ou desarchive un groupe */
        [Authorize(Roles = "Admin,Enseignant")]
        [HttpPatch("archivage/{id}")]
        public async Task<IActionResult> ArchivageGroupe(int id, AnyType anyType) {
            try
            {
                //trouver le groupe
                var groupeCours = await _context.LsGroupeCours.FirstOrDefaultAsync(gc => gc.Id == id);

                //aucun groupe trouver
                if (groupeCours == null) {
                    return BadRequest();
                }

                //si le groupe est pas archiver, il faut l'archiver
                if (!groupeCours.Archiver)
                {
                    groupeCours.Archiver = true;

                    //final
                    await _context.SaveChangesAsync();
                    return Ok();
                }

                //si le groupe est archiver, il faut le sortir de sont archivage
                else
                {
                    //pour eviter les problemes on dois refaire un lien 
                    string code = CreationCode();

                    //update du groupe
                    groupeCours.Lien = code;
                    groupeCours.Archiver = false;

                    //final
                    await _context.SaveChangesAsync();
                    return Ok(groupeCours);
                }
            }
            catch {
                return StatusCode(500, "Une erreur est survenue lors de l'archivage ou le desarchivage du groupe");
            }
        }

        [Authorize(Roles = "Admin,Enseignant")]
        [HttpPatch("bloquage/{id_groupe}/{id_etudiant}")]
        public async Task<IActionResult> BlocageEtudiant(int id_groupe, int id_etudiant) {
            try {
                //trouver les elements
                var groupeCours = await _context.LsGroupeCours.FirstOrDefaultAsync(gc => gc.Id == id_groupe);
                var etudiant = await _context.Etudiants.FirstOrDefaultAsync(e => e.Id == id_etudiant);

                //verifier que tout est correction
                if (groupeCours == null) { return BadRequest("Le groupe est inexitant"); }
                if (etudiant == null) { return BadRequest("L'etudiant est inexistant"); }

                //tout est bon donc ajouter ou retirer l'etudiant de la liste des etudiants bloquer
                List<int>? listId = groupeCours.EtudiantIdBloquer;

                //si la liste est vide on s'embete pas je creer la liste avec l'etudiant
                if (listId == null) {
                    groupeCours.EtudiantIdBloquer = new List<int> { id_etudiant };
                    await _context.SaveChangesAsync();
                    return Ok();
                }
                //l'etudiant doit etre bloquer
                if (!listId.Contains(id_etudiant)) {
                    groupeCours.EtudiantIdBloquer.Add(id_etudiant);
                    await _context.SaveChangesAsync();
                    return Ok();
                }
                //l'etudiant doit etre debloquer
                else {
                    groupeCours.EtudiantIdBloquer.Remove(id_etudiant);
                    await _context.SaveChangesAsync();
                    return Ok();
                }
            }
            catch
            {
                return StatusCode(500, "Une erreur est survenue lors de l'archivage ou le desarchivage du groupe");
            }
        }

        //METHODE PRIVER
        /** generation d'un code */
        private string CreationCode() {
            //generer une premiere fois un code
            Random random = new Random();
            string code = string.Empty;
            for (int i = 0; i < 6; i++)
            {
                code += random.Next(0, 10).ToString();
            }

            //boucle de verification avec la database
            var listGroupeCours = _context.LsGroupeCours.ToList();
            var CodeIdentique = false;
            while (true)
            {
                if (listGroupeCours != null)
                {
                    //parcourir la liste des groupes
                    foreach (GroupeCours groupe in listGroupeCours)
                    {
                        //faire la comparaison
                        if (groupe.Lien == code && groupe.Archiver == false) { CodeIdentique = true; }
                    }

                    //regenerer un nouveau code si necessaire
                    if (CodeIdentique)
                    {
                        CodeIdentique = false;
                        code = string.Empty;
                        for (int i = 0; i < 6; i++)
                        {
                            code += random.Next(0, 10).ToString();
                        }
                    }
                    else
                    { //le code est bon donc on arrete la boucle
                        break;
                    }
                }
                else { break; }
                
            }

            //return
            return code;
        }

        private async Task ReassignerNumerosActivites(int groupeCoursId)
        {
            // Récupérer les activités du groupe et les réattribuer
            var activitesRestantes = await _context.Activities
                .Where(a => a.GroupeCoursId == groupeCoursId)
                .OrderBy(a => a.Id)
                .ToListAsync();

            for (int i = 0; i < activitesRestantes.Count; i++)
            {
                activitesRestantes[i].NumeroActivite = i + 1;
            }

            // Sauvegarder les changements
            await _context.SaveChangesAsync();
        }
    }
}
