
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace FixTrack.API.DTOs
{
    public class AjoutPhotoDto
    {
        [Required(ErrorMessage = "La photo est obligatoire.")]
        public IFormFile Photo { get; set; } = null!;
    }
}
