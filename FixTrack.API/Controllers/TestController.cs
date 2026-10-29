
using Microsoft.AspNetCore.Mvc;

namespace FixTrack.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get(
            [FromServices] IWebHostEnvironment environnement)
        {
            if (!environnement.IsDevelopment())
            {
                return NotFound();
            }

            return Ok(new
            {
                message = "Bienvenue dans FixTrack API",
                statut = "Fonctionnel",
                version = "1.0"
            });
        }
    }
}
