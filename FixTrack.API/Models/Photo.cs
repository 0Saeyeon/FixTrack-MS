
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("PHOTO")]
    public class Photo
    {
        [Key]
        public int IdPhoto { get; set; }

        [Required]
        [MaxLength(500)]
        public string UrlPhoto { get; set; } = string.Empty;

        [Required]
        public int IdDemande { get; set; }

        [ForeignKey(nameof(IdDemande))]
        public DemandeMaintenance Demande { get; set; } = null!;
    }
}
