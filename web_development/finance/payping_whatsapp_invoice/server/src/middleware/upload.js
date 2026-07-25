import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { AppError } from "../utils/AppError.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "..", "uploads"),
  filename(_req, file, callback) {
    const ext = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

export const uploadLogo = multer({
  storage,
  limits: {
    fileSize: 1024 * 1024
  },
  fileFilter(_req, file, callback) {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.mimetype)) {
      callback(new AppError("Logo must be PNG, JPG, or WebP", 400));
      return;
    }
    callback(null, true);
  }
});
