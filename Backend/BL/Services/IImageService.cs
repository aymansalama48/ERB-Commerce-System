using Microsoft.AspNetCore.Http;

namespace BL.Services
{
    public interface IImageService
    {
        string? UploadImage(IFormFile? file, string folderName);
        void DeleteImage(string? imagePath);
    }
}