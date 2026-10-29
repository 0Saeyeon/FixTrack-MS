
using FixTrack.API.Data;
using FixTrack.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;

namespace FixTrack.API.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class RolesController : ControllerBase

    {
        private readonly FixTrackDbContext _context;

        public RolesController(FixTrackDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Role>>> GetRoles()
        {
            var roles = await _context.Roles
                .AsNoTracking()
                .ToListAsync();

            return Ok(roles);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Role>> GetRole(int id)
        {
            if (id <= 0)
            {
                return BadRequest(
                    "L'identifiant du rôle doit être supérieur à zéro.");
            }

            var role = await _context.Roles
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.IdRole == id);

            if (role == null)
            {
                return NotFound(
                    $"Aucun rôle trouvé avec l'identifiant {id}.");
            }

            return Ok(role);
        }

        [Authorize(Roles = "Administrateur")]
        [HttpPost]
        public async Task<ActionResult<Role>> CreateRole(
            [FromBody] Role role)
        {
            if (role == null)
            {
                return BadRequest("Les données du rôle sont obligatoires.");
            }

            role.NomRole = role.NomRole?.Trim() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(role.NomRole))
            {
                return BadRequest("Le nom du rôle est obligatoire.");
            }

            if (role.NomRole.Length > 50)
            {
                return BadRequest(
                    "Le nom du rôle ne doit pas dépasser 50 caractères.");
            }

            bool existe = await _context.Roles
                .AnyAsync(r => r.NomRole == role.NomRole);

            if (existe)
            {
                return Conflict("Ce rôle existe déjà.");
            }

            role.IdRole = 0;


            _context.Roles.Add(role);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
                when (ex.InnerException is SqlException sqlEx
                      && (sqlEx.Number == 2601 || sqlEx.Number == 2627))
            {
                return Conflict("Ce rôle existe déjà.");
            }

            return CreatedAtAction(
                nameof(GetRole),
                new { id = role.IdRole },
                role);

        }


    }
}
