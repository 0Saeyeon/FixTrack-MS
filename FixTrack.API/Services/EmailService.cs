
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using MimeKit;

namespace FixTrack.API.Services
{
    public class EmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task EnvoyerEmailAsync(
            string destinataire,
            string sujet,
            string contenu)
        {
            var host = _configuration["Smtp:Host"]
                ?? throw new InvalidOperationException(
                    "Le serveur SMTP est manquant.");

            var port = _configuration.GetValue<int>("Smtp:Port");

            var utilisateur = _configuration["Smtp:UserName"]
                ?? throw new InvalidOperationException(
                    "L'utilisateur SMTP est manquant.");

            var motDePasse = _configuration["Smtp:Password"]
                ?? throw new InvalidOperationException(
                    "Le mot de passe SMTP est manquant.");

            var expediteur = _configuration["Smtp:FromEmail"]
                ?? throw new InvalidOperationException(
                    "L'adresse d'expédition est manquante.");

            var nomExpediteur = _configuration["Smtp:FromName"]
                ?? "FixTrack M&S";

            var message = new MimeMessage();

            message.From.Add(
                new MailboxAddress(nomExpediteur, expediteur));

            message.To.Add(
                MailboxAddress.Parse(destinataire));

            message.Subject = sujet;

            message.Body = new TextPart("plain")
            {
                Text = contenu
            };

            using var client = new SmtpClient();

            client.Timeout = 15000;

            await client.ConnectAsync(
                host,
                port,
                SecureSocketOptions.StartTls);

            await client.AuthenticateAsync(
                utilisateur,
                motDePasse);

            await client.SendAsync(message);

            await client.DisconnectAsync(true);
        }
    }
}
