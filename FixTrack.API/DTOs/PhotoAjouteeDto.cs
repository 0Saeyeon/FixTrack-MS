
namespace FixTrack.API.Dtos
{
    public class PhotoAjouteeDto
    {
        public int IdPhoto { get; set; }

        public int IdDemande { get; set; }

        public string Message { get; set; } = string.Empty;
    }
}
