
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FixTrack.API.Models
{
    [Table("ROLE")]
    public class Role
    {
        [Key]
        public int IdRole { get; set; }

        [Required]
        [MaxLength(50)]
        public string NomRole { get; set; } = string.Empty;

        public ICollection<Utilisateur> Utilisateurs { get; set; }
            = new List<Utilisateur>();
    }
}
