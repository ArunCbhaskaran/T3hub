import { v2 as cloudinary } from "cloudinary";
import env from "../config/env.js";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

/**
 * Uploads a base64 encoded image string to Cloudinary
 * @param {string} fileStr - Base64 encoded image string
 * @param {string} folder - Folder name in Cloudinary (e.g., 'tournaments/logos')
 * @returns {Promise<string>} - The secure URL of the uploaded image
 */
export const uploadImage = async (fileStr, folder = "t3hub/general") => {
  try {
    if (!fileStr) return null;
    
    // Check if it's already a URL (e.g., when editing and keeping the same image)
    if (fileStr.startsWith("http")) return fileStr;
    
    const uploadResponse = await cloudinary.uploader.upload(fileStr, {
      folder: folder,
      resource_type: "auto",
    });
    
    return uploadResponse.secure_url;
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw new Error("Failed to upload image");
  }
};

export default cloudinary;
