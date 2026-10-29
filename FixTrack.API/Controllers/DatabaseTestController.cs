
using FixTrack.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace FixTrack.API.Controllers
{
    [Authorize(Roles = "Administrateur")]
    [ApiController]
    [Route("api/[controller]")]
    public class DatabaseTestController : ControllerBase
    {
        private readonly FixTrackDbContext _context;

        public DatabaseTestController(FixTrackDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> TestConnection()
        {
            bool connexionReussie =
                await _context.Database.CanConnectAsync();

            if (!connexionReussie)
            {
                return StatusCode(503, new
                {
                    message = "Connexion SQL Server impossible",
                    statut = "Erreur"
                });
            }

            return Ok(new
            {
                message = "Connexion à FixTrackDB réussie",
                statut = "Fonctionnel"
            });
        }
    }
}
