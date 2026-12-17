
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("JOURNAL_AUDIT")]
    public class JournalAudit
    {
        [Key]
        public int IdJournalAudit { get; set; }

        [Required]
        [MaxLength(100)]
        public string Action { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string TypeEntite { get; set; } = string.Empty;

        public int? IdEntite { get; set; }

        public int? IdUtilisateur { get; set; }

        [MaxLength(1000)]
        public string? AncienneValeur { get; set; }

        [MaxLength(1000)]
        public string? NouvelleValeur { get; set; }

        [Required]
        public DateTime DateAction { get; set; } = DateTime.UtcNow;
    }
}
