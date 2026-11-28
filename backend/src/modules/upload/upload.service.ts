import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import * as fs from 'fs';
import * as path from 'path';

export interface UploadResult {
  url: string;
  publicId: string;
  format: string;
  width?: number;
  height?: number;
}

@Injectable()
export class UploadService {
  private useCloudinary: boolean;
  private localUploadPath: string;

  constructor(
    private configService: ConfigService,
    private logger: LoggerService,
  ) {
    this.logger.setContext('UploadService');

    const cloudName = this.configService.get<string>('cloudinary.cloudName');
    const apiKey = this.configService.get<string>('cloudinary.apiKey');
    const apiSecret = this.configService.get<string>('cloudinary.apiSecret');

    this.useCloudinary = !!(cloudName && apiKey && apiSecret && cloudName !== 'your_cloud_name');

    if (this.useCloudinary) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
      this.logger.log('Cloudinary configured successfully');
    } else {
      this.logger.log('Cloudinary not configured, using local storage');
    }

    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    this.localUploadPath = isServerless
      ? path.join('/tmp', 'uploads')
      : path.join(process.cwd(), 'uploads');
    this.ensureUploadDirectory();
  }

  private ensureUploadDirectory(): void {
    if (!fs.existsSync(this.localUploadPath)) {
      fs.mkdirSync(this.localUploadPath, { recursive: true });
    }
  }

  async uploadImage(
    file: Express.Multer.File,
    folder = 'propio-connect',
  ): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.');
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('File too large. Maximum size is 5MB.');
    }

    if (this.useCloudinary) {
      return this.uploadToCloudinary(file, folder);
    } else {
      return this.uploadToLocal(file);
    }
  }

  private async uploadToCloudinary(
    file: Express.Multer.File,
    folder: string,
  ): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder,
            resource_type: 'image',
            transformation: [
              { width: 1920, height: 1080, crop: 'limit' },
              { quality: 'auto' },
              { fetch_format: 'auto' },
            ],
          },
          (error, result: UploadApiResponse | undefined) => {
            if (error) {
              this.logger.error(`Cloudinary upload failed: ${error.message}`);
              reject(new BadRequestException('Image upload failed'));
            } else if (result) {
              this.logger.log(`Image uploaded to Cloudinary: ${result.public_id}`);
              resolve({
                url: result.secure_url,
                publicId: result.public_id,
                format: result.format,
                width: result.width,
                height: result.height,
              });
            } else {
              reject(new BadRequestException('Image upload failed'));
            }
          },
        )
        .end(file.buffer);
    });
  }

  private async uploadToLocal(file: Express.Multer.File): Promise<UploadResult> {
    // SEC-09 fix: derive extension from MIME type, NOT from user-controlled originalname
    const mimeToExt: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
    };
    const ext = mimeToExt[file.mimetype] || '.jpg';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const filename = `${uniqueSuffix}${ext}`;
    const filepath = path.resolve(this.localUploadPath, filename);

    // Guard: ensure the resolved path is still inside the upload directory
    if (!filepath.startsWith(path.resolve(this.localUploadPath))) {
      throw new BadRequestException('Invalid file path detected');
    }

    await fs.promises.writeFile(filepath, file.buffer);

    this.logger.log(`Image uploaded locally: ${filename}`);

    return {
      url: `/uploads/${filename}`,
      publicId: filename,
      format: ext.replace('.', ''),
    };
  }

  async deleteImage(publicId: string): Promise<void> {
    if (this.useCloudinary) {
      try {
        await cloudinary.uploader.destroy(publicId);
        this.logger.log(`Image deleted from Cloudinary: ${publicId}`);
      } catch (error) {
        this.logger.error(`Failed to delete from Cloudinary: ${(error as Error).message}`);
      }
    } else {
      // SEC-09 fix: resolve and guard against path traversal in publicId
      const filepath = path.resolve(this.localUploadPath, path.basename(publicId));
      if (!filepath.startsWith(path.resolve(this.localUploadPath))) {
        this.logger.warn(`Blocked path traversal attempt in deleteImage: ${publicId}`);
        return;
      }
      if (fs.existsSync(filepath)) {
        await fs.promises.unlink(filepath);
        this.logger.log(`Image deleted locally: ${publicId}`);
      }
    }
  }

  async uploadMultipleImages(
    files: Express.Multer.File[],
    folder = 'propio-connect',
  ): Promise<UploadResult[]> {
    const uploadPromises = files.map((file) => this.uploadImage(file, folder));
    return Promise.all(uploadPromises);
  }
}

