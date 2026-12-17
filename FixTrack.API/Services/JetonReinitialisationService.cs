
using System;
using System.Security.Cryptography;

namespace FixTrack.API.Services
{
    public class JetonReinitialisationService
    {
        public const int DureeValiditeMinutes = 15;

        public string GenererJeton()
        {
            byte[] octets = RandomNumberGenerator.GetBytes(32);

            return Convert.ToHexString(octets);
        }

        public string CalculerHash(string jeton)
        {
            byte[] donnees = System.Text.Encoding.UTF8
                .GetBytes(jeton);

            byte[] hash = SHA256.HashData(donnees);

            return Convert.ToHexString(hash);
        }

        public DateTime CalculerExpiration()
        {
            return DateTime.UtcNow.AddMinutes(
                DureeValiditeMinutes);
        }
    }
}
