using System.Diagnostics;
using System.Globalization;
using System.Linq.Expressions;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using ProjetSynthese.Server.Helpers;
using ProjetSynthese.Server.Models;
using ProjetSynthese.Server.Models.DTOs;

namespace ProjetSynthese.Server.Services
{
    public interface ILatexService
    {
        Task<float> CalculateLatex(string expression, List<string> nomSymboles, List<float> valeurSymboles);
        Task<float> CalculateLatexFromJson(string json);
    }

    public class LatexService : ILatexService
    {
        private readonly IConfiguration _configuration;
        private readonly IHostEnvironment _env;

        public LatexService(IConfiguration configuration, IHostEnvironment env)
        {
            _configuration = configuration;
            _env = env;
        }

        public virtual async Task<float> CalculateLatex(string expression, List<string> nomSymboles, List<float> valeurSymboles)
        {
            // Verification si null
            if (string.IsNullOrWhiteSpace(expression) || nomSymboles == null || valeurSymboles == null)
            {
                throw new ArgumentException("Input cannot be null or empty.");
            }

            // Crée le dictionnaire de symboles et leur valeurs
            var symboles = new Dictionary<string, float>();
            for (int i = 0; i < nomSymboles.Count; i++)
            {
                if (i < valeurSymboles.Count) // Pour éviter le out of range
                {
                    symboles[nomSymboles[i]] = valeurSymboles[i];
                }
            }

            // Crée l'objet à sérialiser
            var result = new CalculationResultDto
            {
                Expression = expression,
                Symboles = symboles
            };

            // Sérialise l'objet
            string json = JsonSerializer.Serialize(result);

            // Calcul le latex
            try
            {
                return await CalculateLatexFromJson(json);
            }
            catch (Exception ex)
            {
                throw;
            }
        }

        public virtual async Task<float> CalculateLatexFromJson(string json)
        {
            // Set les paths
            string pythonPath = PythonHelper.GetPythonPath(_configuration);
            string scriptPath = Path.Combine(_env.ContentRootPath, "Scripts", "calculateLatex.py");

            // Encode le json en base64
            string base64Json = Convert.ToBase64String(Encoding.UTF8.GetBytes(json));

            // Process start info pour le script
            ProcessStartInfo psi = new ProcessStartInfo
            {
                FileName = pythonPath,
                Arguments = $"\"{scriptPath}\" \"{base64Json}\"",
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true
            };

            try
            {
                using (Process process = Process.Start(psi))
                {
                    if (process == null)
                    {
                        throw new InvalidOperationException("Failed to start the process.");
                    }

                    // Lis les stream async
                    Task<string> outputTask = process.StandardOutput.ReadToEndAsync();
                    Task<string> errorTask = process.StandardError.ReadToEndAsync();

                    // Attend pour la fin du process
                    process.WaitForExit();

                    // Attend que les tâches finisent
                    string output = await outputTask;
                    string error = await errorTask;

                    if (!string.IsNullOrEmpty(error))
                    {
                        throw new Exception(error);
                    }

                    // Essaie de parse en float pour vérifie la validité du retour
                    bool isValid = float.TryParse(output,
                        NumberStyles.Any,
                        CultureInfo.InvariantCulture,
                        out float outputFloat);

                    if (!isValid)
                    {
                        throw new ArgumentException("Symboles invalide");
                    }

                    return outputFloat;
                }
            }
            catch (Exception ex)
            {
                throw;
            }
        }
    }
}
