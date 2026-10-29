
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("INTERVENTION")]
    public class Intervention
    {
        [Key]
        public int IdIntervention { get; set; }

        [Required]
        public int IdDemande { get; set; }

        [ForeignKey(nameof(IdDemande))]
        public DemandeMaintenance Demande { get; set; } = null!;

        [Required]
        public int IdTechnicien { get; set; }

        [ForeignKey(nameof(IdTechnicien))]
        public Utilisateur Technicien { get; set; } = null!;

        public DateTime? DateAssignation { get; set; }

        public DateTime? DateDebut { get; set; }

        public DateTime? DateFin { get; set; }

        [Required]
        [MaxLength(30)]
        public string Statut { get; set; } = "Assignee";

        public RapportIntervention? Rapport { get; set; }
    }
}
