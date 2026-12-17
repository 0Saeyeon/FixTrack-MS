
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class ModificationCategorieProblemeDto
    {
        [Required(ErrorMessage = "Le nom de la catégorie est obligatoire.")]
        [MaxLength(100)]
        public string NomCategorie { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }
    }
}

