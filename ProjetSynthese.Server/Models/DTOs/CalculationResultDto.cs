namespace ProjetSynthese.Server.Models.DTOs
{
    public class CalculationResultDto
    {
        public string Expression { get; set; } = string.Empty;
        public Dictionary<string, float> Symboles { get; set; } = new Dictionary<string, float>();
    }
}
