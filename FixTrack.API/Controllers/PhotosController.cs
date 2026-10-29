
using FixTrack.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using FixTrack.API.DTOs;
using FixTrack.API.Models;



namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PhotosController : ControllerBase
    {
        private readonly FixTrackDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public PhotosController(
            FixTrackDbContext context,
            IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }


        private async Task<bool> PeutAjouterPhotoAsync(int idDemande)
        {
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idUtilisateur))
            {
                return false;
            }

            if (User.IsInRole("Locataire"))
            {
                return await _context.DemandesMaintenance
                    .AnyAsync(d =>
                        d.IdDemande == idDemande &&
                        d.IdLocataire == idUtilisateur);
            }

            if (User.IsInRole("Technicien"))
            {
                return await _context.Interventions
                    .AnyAsync(i =>
                        i.IdDemande == idDemande &&
                        i.IdTechnicien == idUtilisateur);
            }

            return false;
        }

        private async Task<bool> PeutConsulterPhotosAsync(int idDemande)
        {
            var idUtilisateurClaim = User.FindFirstValue("sub");

            if (!int.TryParse(idUtilisateurClaim, out int idUtilisateur))
            {
                return false;
            }

            if (User.IsInRole("Administrateur") ||
                User.IsInRole("Gestionnaire"))
            {
                return await _context.DemandesMaintenance
                    .AnyAsync(d => d.IdDemande == idDemande);
            }

            if (User.IsInRole("Locataire"))
            {
                return await _context.DemandesMaintenance
                    .AnyAsync(d =>
                        d.IdDemande == idDemande &&
                        d.IdLocataire == idUtilisateur);
            }

            if (User.IsInRole("Technicien"))
            {
                return await _context.Interventions
                    .AnyAsync(i =>
                        i.IdDemande == idDemande &&
                        i.IdTechnicien == idUtilisateur);
            }

            return false;
        }



        [HttpGet("demandes/{idDemande:int}")]
        [Authorize(Roles = "Locataire,Technicien,Gestionnaire,Administrateur")]

        [ProducesResponseType(
            typeof(List<FixTrack.API.Dtos.PhotoListeDto>),
            StatusCodes.Status200OK,
            "application/json")]

        [ProducesResponseType(
            typeof(FixTrack.API.Dtos.MessageErreurDto),
            StatusCodes.Status400BadRequest,
            "application/json")]
        [ProducesResponseType(
            typeof(void),
            StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(
            typeof(void),
            StatusCodes.Status403Forbidden)]
        [ProducesResponseType(
            typeof(FixTrack.API.Dtos.MessageErreurDto),
            StatusCodes.Status404NotFound,
            "application/json")]

        public async Task<IActionResult> GetPhotosParDemande(int idDemande)
        {
            if (idDemande <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de demande invalide."
                });
            }

            if (!await PeutConsulterPhotosAsync(idDemande))
            {
                return NotFound(new
                {
                    message = "Demande introuvable ou accès non autorisé."
                });
            }

            var photos = await _context.Photos
                .AsNoTracking()
                .Where(p => p.IdDemande == idDemande)
                .OrderBy(p => p.IdPhoto)
                .Select(p => new
                {
                    p.IdPhoto,
                    p.IdDemande
                })
                .ToListAsync();

            return Ok(photos);
        }




        [HttpGet("{idPhoto:int}/contenu")]
        [Authorize(Roles = "Locataire,Technicien,Gestionnaire,Administrateur")]
        [ProducesResponseType(
            typeof(FileResult),
            StatusCodes.Status200OK,
            "image/png",
            "image/jpeg")]
        [ProducesResponseType(
            typeof(FixTrack.API.Dtos.MessageErreurDto),
            StatusCodes.Status400BadRequest,
            "application/json")]

        [ProducesResponseType(
            typeof(void),
            StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(
            typeof(void),
            StatusCodes.Status403Forbidden)]

        [ProducesResponseType(
            typeof(FixTrack.API.Dtos.MessageErreurDto),
            StatusCodes.Status404NotFound,
            "application/json")]
        public async Task<IActionResult> GetContenuPhoto(int idPhoto)

        {
            if (idPhoto <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de photo invalide."
                });
            }

            var photo = await _context.Photos
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.IdPhoto == idPhoto);

            if (photo == null ||
                !await PeutConsulterPhotosAsync(photo.IdDemande))
            {
                return NotFound(new
                {
                    message = "Photo introuvable ou accès non autorisé."
                });
            }

            string nomFichier = Path.GetFileName(photo.UrlPhoto);

            string dossier = Path.Combine(
                _environment.ContentRootPath,
                "StockagePrive",
                "photos");

            string cheminComplet = Path.Combine(dossier, nomFichier);

            if (!System.IO.File.Exists(cheminComplet))
            {
                return NotFound(new
                {
                    message = "Fichier photo introuvable."
                });
            }

            string extension = Path.GetExtension(nomFichier)
                .ToLowerInvariant();

            string typeContenu = extension switch
            {
                ".png" => "image/png",
                ".jpg" or ".jpeg" => "image/jpeg",
                _ => "application/octet-stream"
            };

            var flux = new FileStream(
                cheminComplet,
                FileMode.Open,
                FileAccess.Read,
                FileShare.Read);

            return File(flux, typeContenu);
        }



        [HttpPost("demandes/{idDemande:int}")]
        [Authorize(Roles = "Locataire,Technicien")]
        [Consumes("multipart/form-data")]

        [ProducesResponseType(
            typeof(FixTrack.API.Dtos.PhotoAjouteeDto),
            StatusCodes.Status201Created,
            "application/json")]

        [ProducesResponseType(
            typeof(FixTrack.API.Dtos.MessageErreurDto),
            StatusCodes.Status400BadRequest,
            "application/json")]
        [ProducesResponseType(
            typeof(void),
            StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(
            typeof(void),
            StatusCodes.Status403Forbidden)]
        [ProducesResponseType(
            typeof(FixTrack.API.Dtos.MessageErreurDto),
            StatusCodes.Status404NotFound,
            "application/json")]

        public async Task<IActionResult> AjouterPhoto(
            int idDemande,
            [FromForm] AjoutPhotoDto dto)
        {
            if (idDemande <= 0)
            {
                return BadRequest(new
                {
                    message = "Identifiant de demande invalide."
                });
            }

            if (!await PeutAjouterPhotoAsync(idDemande))
            {
                return NotFound(new
                {
                    message = "Demande introuvable ou accès non autorisé."
                });
            }

            if (dto.Photo == null || dto.Photo.Length == 0)
            {
                return BadRequest(new
                {
                    message = "Veuillez sélectionner une photo."
                });
            }

            const long tailleMaximale = 5 * 1024 * 1024;

            if (dto.Photo.Length > tailleMaximale)
            {
                return BadRequest(new
                {
                    message = "La photo ne doit pas dépasser 5 Mo."
                });
            }

            var extension = Path.GetExtension(dto.Photo.FileName)
                .ToLowerInvariant();

            if (extension != ".jpg" &&
                extension != ".jpeg" &&
                extension != ".png")
            {
                return BadRequest(new
                {
                    message = "Formats acceptés : JPG, JPEG et PNG."
                });
            }

            // Vérification de la signature réelle du fichier.
            byte[] signature = new byte[8];

            using (var lecture = dto.Photo.OpenReadStream())
            {
                int octetsLus = await lecture.ReadAsync(
                    signature.AsMemory(0, signature.Length));

                if (octetsLus < 8)
                {
                    return BadRequest(new
                    {
                        message = "Fichier image invalide."
                    });
                }
            }

            bool estJpeg =
                signature[0] == 0xFF &&
                signature[1] == 0xD8 &&
                signature[2] == 0xFF;

            bool estPng =
                signature[0] == 0x89 &&
                signature[1] == 0x50 &&
                signature[2] == 0x4E &&
                signature[3] == 0x47 &&
                signature[4] == 0x0D &&
                signature[5] == 0x0A &&
                signature[6] == 0x1A &&
                signature[7] == 0x0A;

            if ((extension == ".png" && !estPng) ||
                ((extension == ".jpg" || extension == ".jpeg") && !estJpeg))
            {
                return BadRequest(new
                {
                    message = "Le contenu du fichier ne correspond pas à une image valide."
                });
            }

            string dossier = Path.Combine(
                _environment.ContentRootPath,
                "StockagePrive",
                "photos");

            Directory.CreateDirectory(dossier);

            string nomFichier = $"{Guid.NewGuid():N}{extension}";
            string cheminComplet = Path.Combine(dossier, nomFichier);

            await using (var flux = new FileStream(
                cheminComplet,
                FileMode.CreateNew))
            {
                await dto.Photo.CopyToAsync(flux);
            }

            try
            {
                var photo = new Photo
                {
                    IdDemande = idDemande,
                    UrlPhoto = $"StockagePrive/photos/{nomFichier}"
                };

                _context.Photos.Add(photo);
                await _context.SaveChangesAsync();


                return StatusCode(
                    StatusCodes.Status201Created,
                    new FixTrack.API.Dtos.PhotoAjouteeDto
                    {
                        IdPhoto = photo.IdPhoto,
                        IdDemande = photo.IdDemande,
                        Message = "Photo ajoutée avec succès."
                    });

            }
            catch
            {
                if (System.IO.File.Exists(cheminComplet))
                {
                    System.IO.File.Delete(cheminComplet);
                }

                throw;
            }
        }


    }
}
