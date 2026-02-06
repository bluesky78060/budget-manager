import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Upload directory path (relative to project root)
 */
export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/**
 * Generate a unique filename with timestamp and random string
 */
export function generateFilename(originalName: string): string {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString("hex");
  const ext = path.extname(originalName);
  const basename = path.basename(originalName, ext).replace(/[^a-zA-Z0-9가-힣]/g, "_");

  return `${timestamp}-${randomString}-${basename}${ext}`;
}

/**
 * Upload a file to the local filesystem
 * Returns the filename and public URL
 */
export async function uploadFile(file: File): Promise<{ filename: string; url: string }> {
  // Ensure upload directory exists
  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  // Generate unique filename
  const filename = generateFilename(file.name);
  const filepath = path.join(UPLOAD_DIR, filename);

  // Convert File to Buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Write file to disk
  await fs.writeFile(filepath, buffer);

  // Generate public URL
  const url = `/uploads/${filename}`;

  return { filename, url };
}

/**
 * Delete a file from the filesystem
 */
export async function deleteFile(filename: string): Promise<void> {
  const filepath = path.join(UPLOAD_DIR, filename);

  try {
    await fs.unlink(filepath);
  } catch (error) {
    // Ignore if file doesn't exist
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
}

/**
 * Check if a file exists
 */
export async function fileExists(filename: string): Promise<boolean> {
  const filepath = path.join(UPLOAD_DIR, filename);

  try {
    await fs.access(filepath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get file stats
 */
export async function getFileStats(filename: string) {
  const filepath = path.join(UPLOAD_DIR, filename);
  return await fs.stat(filepath);
}
