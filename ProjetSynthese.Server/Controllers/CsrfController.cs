using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ProjetSynthese.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CsrfController : ControllerBase
    {
        [HttpGet]
        /**
         * Ceci est une requete API execute lors de la generation du componant angular si il risque d'appeler une requete important (autre requete que GET)
         */
        public IActionResult GetCsrfToken() 
        {
            return Ok();
        }
    }
}
