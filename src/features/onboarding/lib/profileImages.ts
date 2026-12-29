/**
 * Isolated Stage 05 profile image helper layer.
 * Client-side validation, canvas cropping, and staged mock upload pipeline.
 * Ready to swap for Laravel 13 signed upload / media library endpoints later.
 */

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB mock limit

export const AVATAR_PREVIEW_SIZES = [32, 48, 80, 128, 200] as const;
export type AvatarPreviewSize = (typeof AVATAR_PREVIEW_SIZES)[number];

export const BANNER_RECOMMENDED_WIDTH = 1500;
export const BANNER_RECOMMENDED_HEIGHT = 500;
export const BANNER_ASPECT_RATIO = 3; // 3:1

export type ImageUploadState =
  | 'empty'
  | 'selected'
  | 'uploading'
  | 'processing'
  | 'success'
  | 'failed'
  | 'invalid_file'
  | 'too_large'
  | 'removed';

export interface ImageTransform {
  /** Normalized pan offset relative to crop frame width/height (-1 to 1 typical range). */
  offsetX: number;
  offsetY: number;
  /** Zoom multiplier (1 to 3). */
  zoom: number;
  /** Rotation in degrees (multiples of 90 for avatar; 0 for banner). */
  rotation: number;
}

export const DEFAULT_IMAGE_TRANSFORM: ImageTransform = {
  offsetX: 0,
  offsetY: 0,
  zoom: 1,
  rotation: 0,
};

export interface ImageValidationResult {
  ok: boolean;
  state: 'selected' | 'invalid_file' | 'too_large';
  message?: string;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validates file type (JPG/JPEG, PNG, WebP) and max size (5 MB).
 * Checks both MIME type and filename extension safely.
 */
export function validateProfileImageFile(file: File): ImageValidationResult {
  const mime = (file.type || '').toLowerCase();
  const lowerName = (file.name || '').toLowerCase();
  const hasAllowedExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasAllowedMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);

  if (!hasAllowedMime && !hasAllowedExt) {
    return {
      ok: false,
      state: 'invalid_file',
      message: 'Unsupported file type. Choose a JPG, JPEG, PNG, or WebP image.',
    };
  }

  if (file.type && !hasAllowedMime) {
    return {
      ok: false,
      state: 'invalid_file',
      message: 'Unsupported file type. Choose a JPG, JPEG, PNG, or WebP image.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      ok: false,
      state: 'too_large',
      message: `Image exceeds the 5 MB limit (${formatBytes(file.size)} selected). Choose a smaller file.`,
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      state: 'invalid_file',
      message: 'Selected file appears to be empty. Choose a valid JPG, PNG, or WebP image.',
    };
  }

  return { ok: true, state: 'selected' };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.src = src;
  });
}

/**
 * Computes base cover dimensions so a rotated image always covers the crop box at zoom = 1.
 */
function getCoverDrawSize(
  naturalW: number,
  naturalH: number,
  frameW: number,
  frameH: number,
  rotationDeg: number,
): { drawW: number; drawH: number } {
  const rad = ((rotationDeg % 360) * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const rotW = naturalW * cos + naturalH * sin;
  const rotH = naturalW * sin + naturalH * cos;
  const scale = Math.max(frameW / rotW, frameH / rotH);
  return { drawW: naturalW * scale, drawH: naturalH * scale };
}

/**
 * Renders the cropped square avatar image onto a canvas and exports a compact data URL.
 * Works identically for previewing at 32px, 48px, 80px, 128px, and 200px.
 */
export async function renderCroppedAvatar(
  src: string,
  transform: ImageTransform,
  outputSize = 400,
): Promise<string> {
  const img = await loadImageElement(src);
  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable.');

  ctx.clearRect(0, 0, outputSize, outputSize);
  const { drawW, drawH } = getCoverDrawSize(
    img.naturalWidth || img.width || outputSize,
    img.naturalHeight || img.height || outputSize,
    outputSize,
    outputSize,
    transform.rotation,
  );

  ctx.save();
  ctx.translate(
    outputSize / 2 + transform.offsetX * outputSize,
    outputSize / 2 + transform.offsetY * outputSize,
  );
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(transform.zoom, transform.zoom);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return canvas.toDataURL('image/webp', 0.86);
}

/**
 * Renders a 3:1 cropped banner image onto a canvas and exports a compact data URL.
 */
export async function renderCroppedBanner(
  src: string,
  transform: ImageTransform,
  outputWidth = 1200,
  outputHeight = 400,
): Promise<string> {
  const img = await loadImageElement(src);
  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable.');

  ctx.clearRect(0, 0, outputWidth, outputHeight);
  const { drawW, drawH } = getCoverDrawSize(
    img.naturalWidth || img.width || outputWidth,
    img.naturalHeight || img.height || outputHeight,
    outputWidth,
    outputHeight,
    transform.rotation,
  );

  ctx.save();
  ctx.translate(
    outputWidth / 2 + transform.offsetX * outputWidth,
    outputHeight / 2 + transform.offsetY * outputHeight,
  );
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(transform.zoom, transform.zoom);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return canvas.toDataURL('image/webp', 0.82);
}

/**
 * Clamps drag offsets so users cannot pan the image completely out of the crop viewport.
 */
export function clampTransformOffset(value: number, zoom: number): number {
  const max = Math.max(0.35, (zoom - 0.5) * 0.65);
  return Math.max(-max, Math.min(max, value));
}

/**
 * Simulates the frontend upload -> processing -> success/failed lifecycle.
 * Keep this isolated so future Laravel 13 backend integration replaces only this function.
 */
export async function runMockImageUploadPipeline(
  onState: (state: ImageUploadState) => void,
  options?: { simulateFailure?: boolean },
): Promise<boolean> {
  onState('uploading');
  await new Promise((resolve) => window.setTimeout(resolve, 360));
  if (options?.simulateFailure) {
    onState('failed');
    return false;
  }
  onState('processing');
  await new Promise((resolve) => window.setTimeout(resolve, 320));
  onState('success');
  return true;
}

/** Returns user-friendly status copy for each of the 9 Stage 05 image states. */
export function getImageStateCopy(
  state: ImageUploadState,
  kind: 'avatar' | 'banner',
): { label: string; description: string; tone: 'neutral' | 'primary' | 'positive' | 'warning' | 'destructive' } {
  const noun = kind === 'avatar' ? 'profile photo' : 'banner image';
  switch (state) {
    case 'empty':
      return {
        label: 'No image uploaded',
        description:
          kind === 'avatar'
            ? 'Optional. Your neutral initials avatar is shown until you upload a photo.'
            : 'Optional. A clean neutral banner surface is shown until you upload an image.',
        tone: 'neutral',
      };
    case 'selected':
      return {
        label: 'Image selected',
        description: `Adjust framing and confirm to save your ${noun}.`,
        tone: 'primary',
      };
    case 'uploading':
      return {
        label: 'Uploading image...',
        description: `Transferring your ${noun} in local preview mode.`,
        tone: 'warning',
      };
    case 'processing':
      return {
        label: 'Processing crop...',
        description: `Generating optimized preview sizes for your ${noun}.`,
        tone: 'warning',
      };
    case 'success':
      return {
        label: 'Saved',
        description: `Your ${noun} has been updated across all synced previews.`,
        tone: 'positive',
      };
    case 'failed':
      return {
        label: 'Upload failed',
        description: `The preview upload could not finish. Retry or choose a different ${noun}.`,
        tone: 'destructive',
      };
    case 'invalid_file':
      return {
        label: 'Invalid file type',
        description: 'Only JPG, JPEG, PNG, and WebP images are supported.',
        tone: 'destructive',
      };
    case 'too_large':
      return {
        label: 'File too large',
        description: 'Maximum upload size is 5 MB. Compress or choose a smaller image.',
        tone: 'destructive',
      };
    case 'removed':
      return {
        label: 'Image removed',
        description:
          kind === 'avatar'
            ? 'Reverted to your neutral initials avatar.'
            : 'Removed your cover banner image.',
        tone: 'neutral',
      };
  }
}
