using System.Globalization;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.Reponse;

namespace ProjetSynthese.Server.Services
{
    public interface IExerciceInstanceService
    {
        Task<ExerciceInstance> GetOrGenerateExerciceInstanceAsync(int exerciceId, string utilisateurId, bool nouvelleInstance);
        Task<List<ReponseUtilisateur>> GetMostRecentReponsesUtilisateur(int exerciceInstanceId, int questionId);
        Task<List<ReponseUtilisateur>> RepondreQuestionAsync(int exerciceInstanceId, int questionId, List<string> reponses, string utilisateurId);
    }

    public class ExerciceInstanceService : IExerciceInstanceService
    {
        private readonly MyDbContext _context;
        private readonly ILatexService _latexService;

        public ExerciceInstanceService(MyDbContext context, ILatexService latexService)
        {
            _context = context;
            _latexService = latexService;
        }

        /**
         * Accède ou génère une exercice instance
         */
        public async Task<ExerciceInstance> GetOrGenerateExerciceInstanceAsync(int exerciceId, string utilisateurId, bool nouvelleInstance)
        {
            // Vérifie si une exercice instance existe déjà   
            var doesExerciceInstanceExist = await verifyExerciceInstanceExist(exerciceId, utilisateurId);

            // Vérifie si il faut crée une nouvelle exercice instance
            if (!doesExerciceInstanceExist || nouvelleInstance)
            {
                // Crée une nouvelle exercice instance
                int generatedExerciceId = await generateExerciceInstance(exerciceId, utilisateurId);
                if (generatedExerciceId < 0)
                {
                    throw new Exception("Erreur durant la création de l'exercice instancié.");
                }
            }

            // Retourne l'exercice instance
            var exerciceInstance = await _context.ExercicesInstance
                .Include(e => e.VariablesInstance)
                .Include(e => e.Exercice)
                .Include(q => q.ReponsesUtilisateur)
                .OrderByDescending(e => e.DateGenere)
                .FirstOrDefaultAsync(e => e.ExerciceId == exerciceId && e.UtilisateurId == utilisateurId);

            exerciceInstance.Exercice.ExercicesInstance = null;

            if (exerciceInstance == null)
            {
                throw new Exception("Aucun exercice instancié trouvé.");
            }

            return exerciceInstance;
        }

        /**
         * Retourne la réponse la plus récente de l'utilisateur
         */
        public async Task<List<ReponseUtilisateur>> GetMostRecentReponsesUtilisateur(int exerciceInstanceId, int questionId)
        {
            return await _context.ReponsesUtilisateur
                .Where(q => q.ExerciceInstanceId == exerciceInstanceId
                         && q.QuestionId == questionId
                         && q.DateRepondu == _context.ReponsesUtilisateur
                             .Where(r => r.ExerciceInstanceId == exerciceInstanceId
                                      && r.QuestionId == questionId)
                             .Max(r => r.DateRepondu))
                .ToListAsync();
        }

        /**
        * Répond à une question
        */
        public async Task<List<ReponseUtilisateur>> RepondreQuestionAsync(int exerciceInstanceId, int questionId, List<string> reponses, string utilisateurId)
        {
            // Accède à l'exercice instance
            var exerciceInstance = await _context.ExercicesInstance
                .FirstOrDefaultAsync(ei => ei.Id == exerciceInstanceId);

            if (exerciceInstance == null)
            {
                throw new Exception("Exercice instance non trouvée.");
            }

            // Vérifie si l'exercice instance lui appartient
            if (exerciceInstance.UtilisateurId != utilisateurId)
            {
                throw new UnauthorizedAccessException("Vous n'êtes pas autorisé à accéder aux réponses de cet exercice.");
            }

            if (reponses == null || !reponses.Any())
            {
                throw new ArgumentException("Aucune réponse fournie.");
            }

            DateTime dateReponse = DateTime.Now;
            List<ReponseUtilisateur> nouvellesReponses = new List<ReponseUtilisateur>();

            // Ajoute les réponse
            for (int i = 0; i < reponses.Count; i++)
            {
                var reponse = reponses[i];

                // Calcul la réponse
                var isCorrect = await isAnswer(exerciceInstanceId, questionId, reponse, i);

                // N'ajoute pas la réponse si null
                if (isCorrect == null)
                {
                    continue;
                }

                // Ajoute la réponse à la liste
                var reponseUtilisateur = new ReponseUtilisateur
                {
                    ExerciceInstanceId = exerciceInstanceId,
                    QuestionId = questionId,
                    Position = i,
                    Valeur = reponse,
                    IsCorrect = (bool)isCorrect,
                    DateRepondu = dateReponse,
                };

                nouvellesReponses.Add(reponseUtilisateur);
            }

            // Sauvegarde les changements
            _context.ReponsesUtilisateur.AddRange(nouvellesReponses);
            await _context.SaveChangesAsync();

            // Renvoie les réponses les plus récentes
            return await _context.ReponsesUtilisateur
                .Where(q => q.ExerciceInstanceId == exerciceInstanceId
                         && q.QuestionId == questionId
                         && q.DateRepondu == _context.ReponsesUtilisateur
                             .Where(r => r.ExerciceInstanceId == exerciceInstanceId
                                      && r.QuestionId == questionId)
                             .Max(r => r.DateRepondu))
                .ToListAsync();
        }


        /**
         * Vérifie si une exercice d'instance existe
         */
        private async Task<bool> verifyExerciceInstanceExist(int exerciceId, string utilisateurId)
        {
            var doesExerciceInstanceExist = await _context.ExercicesInstance
                    .AnyAsync(e => e.ExerciceId == exerciceId && e.UtilisateurId == utilisateurId);

            return doesExerciceInstanceExist;
        }

        /**
         * Génère une exercice pour l'utilisateur
         */
        private async Task<int> generateExerciceInstance(int exerciceId, string utilisateurId)
        {
            // Vérifie si la base de données prend en charge les transactions (pour les tests)
            var supportsTransactions = _context.Database.IsRelational();

            // Crée une transaction pour façilement rollback
            using var transaction = supportsTransactions ? await _context.Database.BeginTransactionAsync() : null;

            try
            {
                var exercice = await _context.Exercices
                    .Include(e => e.Variables)
                    .FirstOrDefaultAsync(e => e.Id == exerciceId);

                if (exercice == null)
                {
                    return -1;
                }

                // Crée le nouvelle exercice instancié
                ExerciceInstance newExerciceInstance = new ExerciceInstance();
                newExerciceInstance.ExerciceId = exercice.Id;
                newExerciceInstance.UtilisateurId = utilisateurId;
                newExerciceInstance.DateGenere = DateTime.Now;

                _context.ExercicesInstance.Add(newExerciceInstance);

                // Sauvegarde les changements
                await _context.SaveChangesAsync();

                // Génère les variables
                var variables = exercice.Variables ?? Enumerable.Empty<Variable>();

                foreach (var variable in variables)
                {
                    var resultat = await generateVariableInstance(variable, newExerciceInstance.Id);
                    if (!resultat)
                    {
                        if (transaction != null)
                        {
                            await transaction.RollbackAsync();
                        }
                        return -1;
                    }
                }

                if (transaction != null)
                {
                    await transaction.CommitAsync();
                }
                return newExerciceInstance.Id;
            }
            catch (Exception)
            {
                if (transaction != null)
                {
                    await transaction.RollbackAsync();
                }
                return -1;
            }
        }

        /**
         * Génère une variable instancié
         */
        private async Task<bool> generateVariableInstance(Variable variable, int exerciceInstanceId)
        {
            try
            {
                // Charger les plages exclues pour cette variable
                var excludeRanges = await _context.ExcludeRanges
                    .Where(er => er.VariableId == variable.Id)
                    .ToListAsync();

                float randomValue;
                bool isValidValue = false;
                int maxAttempts = 100; // Éviter une boucle infinie et pour pas faire absolument exploser le serveur
                int attempts = 0;
                Random random = new Random();

                // Récupere le nombre de chifre apres la virgule
                int incrementNbVirgule = BitConverter.GetBytes(decimal.GetBits((decimal)variable.Increment)[3])[2];

                do
                {
                    if (variable.Min == variable.Max)
                    {
                        randomValue = variable.Min;
                    }
                    else if (variable.Max > variable.Min)
                    {
                        randomValue = (float)(random.NextDouble() * (variable.Max - variable.Min) + variable.Min);
                        randomValue = (float)(Math.Round(randomValue / variable.Increment) * variable.Increment);
                        randomValue = (float)Math.Round(randomValue, incrementNbVirgule);
                    }
                    else
                    {
                        randomValue = (float)(random.NextDouble() * (variable.Min - variable.Max) + variable.Max);
                        randomValue = (float)(Math.Round(randomValue / variable.Increment) * variable.Increment);
                        randomValue = (float)Math.Round(randomValue, incrementNbVirgule);
                    }

                    // Par défaut, on considère la valeur comme valide
                    isValidValue = true;

                    // Vérifier si la valeur est dans une plage exclue
                    if (excludeRanges != null && excludeRanges.Any())
                    {
                        foreach (var range in excludeRanges)
                        {
                            if (randomValue >= range.Start && randomValue <= range.End)
                            {
                                isValidValue = false;
                                break;
                            }
                        }
                    }

                    attempts++;
                } while (!isValidValue && attempts < maxAttempts);

                // Si on n'a pas trouvé de valeur valide après maxAttempts essais
                if (!isValidValue)
                {
                    Console.WriteLine($"Impossible de générer une valeur valide pour la variable {variable.Nom} après {maxAttempts} tentatives");
                    return false;
                }

                // Crée l'objet dans la db
                VariableInstance newVariableInstance = new VariableInstance
                {
                    ExerciceInstanceId = exerciceInstanceId,
                    VariableId = variable.Id,
                    Valeur = randomValue
                };

                _context.VariablesInstance.Add(newVariableInstance);

                // Sauvegarde les changements
                await _context.SaveChangesAsync();

                // Log de la valeur générée (pour le débogage)
                Console.WriteLine($"Variable {variable.Nom} générée avec la valeur {randomValue}");

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erreur lors de la génération de la variable {variable.Nom}: {ex.Message}");
                return false;
            }
        }


        /**
         * Vérifie si la réponse de l'utilisateur est bonne
         */
        private async Task<bool?> isAnswer(int exerciceInstanceId, int questionId, string reponseUtilisateurStr, int position)
        {
            try
            {
                // Accède à la question
                var question = await _context.Questions
                    .Include(q => q.Reponses)
                    .FirstOrDefaultAsync(q => q.Id == questionId);

                // Vérifie que la question existe et à une ou des réponses
                if (question?.Reponses == null)
                {
                    return null;
                }

                // Loop a travert les réponses pour trouvé si une match
                foreach (var reponse in question.Reponses)
                {
                    if (reponse is ReponseChoix)
                    {
                        if (isAnswerQuestionChoix(reponse as ReponseChoix, reponseUtilisateurStr))
                        {
                            return true;
                        }
                    }
                    else if (reponse is ReponseDeroulante)
                    {
                        if (isAnswerQuestionDeroulante(reponse as ReponseDeroulante, reponseUtilisateurStr, position))
                        {
                            return true;
                        }
                    }
                    else if (reponse is ReponseNumerique)
                    {
                        if (await isAnswerQuestionNumerique(reponse as ReponseNumerique, reponseUtilisateurStr, exerciceInstanceId))
                        {
                            return true;
                        }
                    }
                    else if (reponse is ReponseTroue)
                    {
                        if (isAnswerQuestionTroue(reponse as ReponseTroue, reponseUtilisateurStr, position))
                        {
                            return true;
                        }
                    }
                }

                return false;
            }
            catch (Exception)
            {
                return null;
            }
        }

        /**
         * Vérifie la réponse d'une reponse possible à une question troué
         */
        private bool isAnswerQuestionTroue(ReponseTroue? reponse, string reponseUtilisateurStr, int position)
        {
            if (reponse?.PositionTexte == position && reponseUtilisateurStr == reponse.Valeur)
            {
                return true;
            }
            return false;
        }

        /**
         * Vérifie la réponse d'une reponse possible à une question à choix
         */
        private bool isAnswerQuestionChoix(ReponseChoix? reponse, string reponseUtilisateurStr)
        {
            if (reponse?.IsAnswer == true && reponseUtilisateurStr == reponse.Valeur)
            {
                return true;
            }
            return false;
        }

        /**
         * Vérifie la réponse d'une reponse possible à une question déroulante
         */
        private bool isAnswerQuestionDeroulante(ReponseDeroulante? reponse, string reponseUtilisateurStr, int position)
        {
            if (reponse?.PositionTexte == position && reponse?.IsAnswer == true && reponseUtilisateurStr == reponse.Valeur)
            {
                return true;
            }
            return false;
        }


        /**
         * Vérifie la réponse d'une reponse possible à une question numérique
         */
        private async Task<bool> isAnswerQuestionNumerique(ReponseNumerique? reponse, string reponseUtilisateurStr, int exerciceInstanceId)
        {
            // Accède au variable instance de l'exercice
            var variablesInstance = await _context.VariablesInstance
                .Where(v => v.ExerciceInstanceId == exerciceInstanceId)
                .Include(v => v.Variable)
                .ToListAsync();

            // Met les valeurs dans 2 liste
            var listeSymboles = new List<string>();
            var listeValeur = new List<float>();
            foreach (var variableInstance in variablesInstance)
            {
                // Vérifie que la variable instancié pointe à une variable
                if (variableInstance.Variable != null)
                {
                    listeSymboles.Add(variableInstance.Variable.Nom);
                    listeValeur.Add(variableInstance.Valeur);
                }
            }

            // Calcul la réponse
            float valeurReponse;
            try
            {
                valeurReponse = await _latexService.CalculateLatex(reponse.Valeur, listeSymboles, listeValeur);
            }
            catch (Exception ex)
            {
                throw;
            }

            // Définit chiffre après la virgule et la marge d'erreur
            int chiffreApresLaVirgule = reponse?.ChiffreApresVirgule ?? 0;
            float margeErreurPourcentage = reponse?.MargeErreur ?? 0;

            float margeErreur = margeErreurPourcentage / 100 * valeurReponse;

            // Convertie l'entré de l'utilisateur en float
            var isSuccessUserInputConvert = float.TryParse(reponseUtilisateurStr, NumberStyles.Float, CultureInfo.InvariantCulture, out float reponseUtilisateurFloat);

            // Vérifie si il y a une erreur durant la conversion
            if (isSuccessUserInputConvert == false)
            {
                return false;
            }

            // TODO enlever quand le calcul 100% certain
            // Affiche la réponse dans la console
            Console.ForegroundColor = ConsoleColor.Green;
            Console.WriteLine("La réponse est " + valeurReponse + " et la marge d'erreur est de " + margeErreur);
            Console.ResetColor();

            // Vérifier si les deux résultats sont égaux avec la marge d'erreur
            if (Math.Abs(valeurReponse - reponseUtilisateurFloat) <= Math.Abs(margeErreur))
            {
                // Les valeurs sont dans la marge d'erreur
                return true;
            }
            else
            {
                // Les valeurs sont différentes
                return false;
            }
        }

    }
}
