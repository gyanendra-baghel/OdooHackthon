import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { ApiError } from './http';

export interface UploadedVehicleDocument {
  originalName: string;
  mimeType: string;
  bytes: number;
  cloudinaryPublicId: string;
  cloudinarySecureUrl: string;
  cloudinaryResourceType: string;
}

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new ApiError(500, 'Cloudinary credentials are not configured');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
}

function uploadBuffer(buffer: Buffer, folder: string): Promise<UploadApiResponse> {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error('Cloudinary upload failed'));
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

export async function uploadVehicleDocuments(
  files: Express.Multer.File[],
  companyId: string,
  registrationNumber: string
): Promise<UploadedVehicleDocument[]> {
  const folderRegistration = registrationNumber.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  const folder = `vehicle-documents/${companyId}/${folderRegistration}`;
  const uploadedDocuments: UploadedVehicleDocument[] = [];

  try {
    for (const file of files) {
      const uploaded = await uploadBuffer(file.buffer, folder);

      uploadedDocuments.push({
        originalName: file.originalname,
        mimeType: file.mimetype,
        bytes: file.size,
        cloudinaryPublicId: uploaded.public_id,
        cloudinarySecureUrl: uploaded.secure_url,
        cloudinaryResourceType: uploaded.resource_type,
      });
    }
  } catch (error) {
    await deleteCloudinaryAssets(uploadedDocuments);
    throw error;
  }

  return uploadedDocuments;
}

export async function deleteCloudinaryAssets(assets: UploadedVehicleDocument[]) {
  if (assets.length === 0) return;
  configureCloudinary();

  await Promise.allSettled(
    assets.map((asset) =>
      cloudinary.uploader.destroy(asset.cloudinaryPublicId, {
        resource_type: asset.cloudinaryResourceType as 'image' | 'raw' | 'video',
      })
    )
  );
}
