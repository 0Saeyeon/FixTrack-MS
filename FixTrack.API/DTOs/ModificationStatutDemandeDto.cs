
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class ModificationStatutDemandeDto
    {
        [Required(ErrorMessage = "Le statut est obligatoire.")]
        [RegularExpression(
            "^(Ouvert|En cours|Résolu|Fermé)$",
            ErrorMessage = "Le statut doit être Ouvert, En cours, Résolu ou Fermé.")]
        public string Statut { get; set; } = string.Empty;
    }
}
