
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class ModificationRapportInterventionDto
    {
        [Required(ErrorMessage = "La description des travaux est obligatoire.")]
        [MinLength(10, ErrorMessage = "La description doit contenir au moins 10 caractères.")]
        public string DescriptionTravaux { get; set; } = string.Empty;

        public string? Commentaires { get; set; }
    }
}
