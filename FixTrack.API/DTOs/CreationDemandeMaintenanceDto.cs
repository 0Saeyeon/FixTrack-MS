
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class CreationDemandeMaintenanceDto
    {
        [Required(ErrorMessage = "Le titre est obligatoire.")]
        [MaxLength(150)]
        public string Titre { get; set; } = string.Empty;

        [Required(ErrorMessage = "La description est obligatoire.")]
        public string Description { get; set; } = string.Empty;

        [Required(ErrorMessage = "La catégorie est obligatoire.")]
        [Range(1, int.MaxValue)]
        public int? IdCategorie { get; set; }
    }
}
