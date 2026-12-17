
using System;

namespace FixTrack.API.DTOs
{
    public class InterventionConsultationDto
    {
        public int IdIntervention { get; set; }

        public int IdDemande { get; set; }

        public int IdTechnicien { get; set; }

        public DateTime? DateAssignation { get; set; }

        public DateTime? DateDebut { get; set; }

        public DateTime? DateFin { get; set; }

        public string Priorite { get; set; } = string.Empty;

        public string Statut { get; set; } = string.Empty;
    }
}
