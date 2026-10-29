
using System.ComponentModel.DataAnnotations;

namespace FixTrack.API.DTOs
{
    public class AssignationInterventionDto
    {
        [Required(ErrorMessage = "Le technicien est obligatoire.")]
        [Range(1, int.MaxValue,
            ErrorMessage = "L'identifiant du technicien doit être valide.")]
        public int? IdTechnicien { get; set; }
    }
}
