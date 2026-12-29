import * as React from 'react';
import {
  Camera,
  Check,
  Loader2,
  Move,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  AVATAR_PREVIEW_SIZES,
  DEFAULT_IMAGE_TRANSFORM,
  clampTransformOffset,
  formatBytes,
  readFileAsDataUrl,
  renderCroppedAvatar,
  runMockImageUploadPipeline,
  validateProfileImageFile,
  type ImageTransform,
  type ImageUploadState,
} from '@/src/features/onboarding/lib/profileImages';
import { Avatar, Progress } from '@/src/components/ui/controls';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { ImageStateNotice } from '@/src/features/onboarding/components/ImageStateNotice';
import { cn } from '@/src/lib/utils';

interface AvatarImageManagerProps {
  value: string;
  displayName: string;
  onChange: (nextUrl: string) => void;
  disabled?: boolean;
}

export function AvatarImageManager({
  value,
  displayName,
  onChange,
  disabled = false,
}: AvatarImageManagerProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const cropBoxRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [state, setState] = React.useState<ImageUploadState>(value ? 'success' : 'empty');
  const [errorDetail, setErrorDetail] = React.useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = React.useState(false);

  // Interactive editor state
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [sourceUrl, setSourceUrl] = React.useState<string | null>(null);
  const [fileMeta, setFileMeta] = React.useState<{ typeLabel: string; sizeLabel: string } | null>(null);
  const [transform, setTransform] = React.useState<ImageTransform>(DEFAULT_IMAGE_TRANSFORM);
  const [previewUrl, setPreviewUrl] = React.useState<string>('');
  const [simulateFailure, setSimulateFailure] = React.useState(false);
  const [progressValue, setProgressValue] = React.useState(0);

  const isBusy = state === 'uploading' || state === 'processing';
  const safeName = displayName.trim() || 'Member';

  React.useEffect(() => {
    if (!editorOpen && !isBusy) {
      setState((prev) => {
        if (prev === 'invalid_file' || prev === 'too_large' || prev === 'failed' || prev === 'removed') {
          return value ? 'success' : prev;
        }
        return value ? 'success' : 'empty';
      });
    }
  }, [value, editorOpen, isBusy]);

  // Render live cropped preview used across all 5 required avatar sizes inside the editor
  React.useEffect(() => {
    if (!editorOpen || !sourceUrl) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      renderCroppedAvatar(sourceUrl, transform, 240)
        .then((url) => {
          if (!cancelled) setPreviewUrl(url);
        })
        .catch(() => {
          if (!cancelled) setPreviewUrl(sourceUrl);
        });
    }, 55);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [editorOpen, sourceUrl, transform]);

  const clearInput = () => {
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSelectedFile = async (file: File | undefined) => {
    if (!file || disabled || isBusy) return;
    clearInput();

    const validation = validateProfileImageFile(file);
    if (!validation.ok) {
      setState(validation.state);
      setErrorDetail(validation.message ?? null);
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const extMatch = (file.type || file.name).toLowerCase();
      const typeLabel = extMatch.includes('png')
        ? 'PNG'
        : extMatch.includes('webp')
          ? 'WebP'
          : 'JPG';
      setFileMeta({ typeLabel, sizeLabel: formatBytes(file.size) });
      setSourceUrl(dataUrl);
      setPreviewUrl(dataUrl);
      setTransform(DEFAULT_IMAGE_TRANSFORM);
      setErrorDetail(null);
      setState('selected');
      setEditorOpen(true);
    } catch {
      setState('failed');
      setErrorDetail('Could not read the selected image file.');
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingOver(false);
    const file = event.dataTransfer.files?.[0];
    void handleSelectedFile(file);
  };

  const handleOpenBrowse = () => {
    if (disabled || isBusy) return;
    inputRef.current?.click();
  };

  const handleEditExisting = () => {
    if (!value || disabled || isBusy) return;
    setSourceUrl(value);
    setPreviewUrl(value);
    setFileMeta({ typeLabel: 'Current photo', sizeLabel: 'Saved preview' });
    setTransform(DEFAULT_IMAGE_TRANSFORM);
    setErrorDetail(null);
    setState('selected');
    setEditorOpen(true);
  };

  const handleCancelEditor = () => {
    if (isBusy) return;
    setEditorOpen(false);
    setSourceUrl(null);
    setPreviewUrl('');
    setFileMeta(null);
    setTransform(DEFAULT_IMAGE_TRANSFORM);
    setErrorDetail(null);
    setState(value ? 'success' : 'empty');
  };

  const handleConfirmCrop = async () => {
    if (!sourceUrl || isBusy) return;
    setErrorDetail(null);
    setProgressValue(22);

    try {
      const croppedUrl = await renderCroppedAvatar(sourceUrl, transform, 400);
      const ok = await runMockImageUploadPipeline(
        (next) => {
          setState(next);
          if (next === 'uploading') setProgressValue(48);
          if (next === 'processing') setProgressValue(82);
          if (next === 'success') setProgressValue(100);
          if (next === 'failed') setProgressValue(0);
        },
        { simulateFailure },
      );

      if (!ok) {
        setErrorDetail('Mock upload failed. Uncheck "Simulate upload failure" or retry.');
        return;
      }

      onChange(croppedUrl);
      setEditorOpen(false);
      setSourceUrl(null);
      setPreviewUrl('');
      setFileMeta(null);
      setTransform(DEFAULT_IMAGE_TRANSFORM);
      setSimulateFailure(false);
      setProgressValue(0);
    } catch {
      setState('failed');
      setProgressValue(0);
      setErrorDetail('Could not process the selected crop. Try another image.');
    }
  };

  const handleRemove = () => {
    if (disabled || isBusy) return;
    onChange('');
    setErrorDetail(null);
    setState('removed');
  };

  const handleResetTransform = () => {
    setTransform(DEFAULT_IMAGE_TRANSFORM);
  };

  const handleZoomStep = (delta: number) => {
    setTransform((prev) => {
      const nextZoom = Math.max(1, Math.min(3, Number((prev.zoom + delta).toFixed(2))));
      return {
        ...prev,
        zoom: nextZoom,
        offsetX: clampTransformOffset(prev.offsetX, nextZoom),
        offsetY: clampTransformOffset(prev.offsetY, nextZoom),
      };
    });
  };

  const handleRotate = (delta: number) => {
    setTransform((prev) => ({
      ...prev,
      rotation: (prev.rotation + delta + 360) % 360,
    }));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isBusy) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.offsetX,
      originY: transform.offsetY,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const box = cropBoxRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !box) return;
    const rect = box.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (event.clientX - drag.startX) / rect.width;
    const dy = (event.clientY - drag.startY) / rect.height;

    setTransform((prev) => ({
      ...prev,
      offsetX: clampTransformOffset(drag.originX + dx, prev.zoom),
      offsetY: clampTransformOffset(drag.originY + dy, prev.zoom),
    }));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const previewTransformStyle: React.CSSProperties = {
    transform: `translate(${transform.offsetX * 100}%, ${transform.offsetY * 100}%) rotate(${transform.rotation}deg) scale(${transform.zoom})`,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Profile photo (optional)</h3>
          <p className="text-xs text-muted-foreground">
            JPG, JPEG, PNG, or WebP up to 5 MB. When empty, your neutral initials avatar is shown.
          </p>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">Max 5 MB</span>
      </div>

      {/* Hidden File Input */}
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(e) => void handleSelectedFile(e.target.files?.[0])}
        className="sr-only"
        aria-label="Upload profile photo"
        disabled={disabled || isBusy}
      />

      {/* Dropzone & Current Avatar */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !isBusy) setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col gap-4 rounded-2xl border border-dashed p-4 sm:flex-row sm:items-center transition-colors',
          isDraggingOver
            ? 'border-primary bg-primary/10'
            : 'border-border bg-secondary/25',
        )}
      >
        <div className="flex items-center gap-4 shrink-0">
          <Avatar src={value} name={safeName} size={80} />
          <div className="sm:hidden min-w-0 space-y-0.5">
            <p className="text-sm font-semibold text-foreground truncate">
              {value ? 'Custom photo set' : 'Neutral initials avatar'}
            </p>
            <p className="text-xs text-muted-foreground">
              Drag an image here or browse your device.
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-3">
          <div className="hidden sm:block space-y-0.5">
            <p className="text-sm font-semibold text-foreground">
              {isDraggingOver
                ? 'Drop your image to edit'
                : value
                  ? 'Profile photo ready'
                  : 'Upload or drag a photo here'}
            </p>
            <p className="text-xs text-muted-foreground">
              Circular crop preview with drag, zoom, rotate, and multi-size checks.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              disabled={disabled || isBusy}
              onClick={handleOpenBrowse}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{value ? 'Replace image' : 'Upload image'}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isBusy}
              onClick={handleOpenBrowse}
            >
              Browse device
            </Button>

            {value && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled || isBusy}
                  onClick={handleEditExisting}
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Adjust crop</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled || isBusy}
                  onClick={handleRemove}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              </>
            )}

            {(state === 'invalid_file' || state === 'too_large' || state === 'failed') && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setErrorDetail(null);
                  setState(value ? 'success' : 'empty');
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Status Notice */}
      <ImageStateNotice state={state} kind="avatar" detail={errorDetail} />

      {/* Current Avatar Size Strip (Compact Readout) */}
      <div className="rounded-xl border border-border bg-card/60 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-foreground">Live size check</p>
          <span className="font-mono text-[11px] text-muted-foreground">
            32 · 48 · 80 · 128 · 200 px
          </span>
        </div>
        <div className="flex flex-wrap items-end gap-4 overflow-x-auto pb-1">
          {AVATAR_PREVIEW_SIZES.map((px) => (
            <div key={px} className="flex flex-col items-center gap-1.5 shrink-0">
              <Avatar src={value} name={safeName} size={px} />
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {px}px
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Avatar Crop Editor Modal */}
      <AdaptiveModal
        open={editorOpen}
        onOpenChange={(next) => {
          if (!next) handleCancelEditor();
        }}
        title="Edit profile photo"
        description="Reposition, zoom, and rotate inside the circle. Changes sync across header, previews, and matching discovery cards."
        maxWidthClass="max-w-4xl"
      >
        {sourceUrl && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
              {/* Source + Interactive Circular Crop */}
              <div className="md:col-span-6 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                    <Move className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>Drag image to reposition</span>
                  </span>
                  {fileMeta && (
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {fileMeta.typeLabel} · {fileMeta.sizeLabel}
                    </span>
                  )}
                </div>

                <div
                  ref={cropBoxRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-2xl border border-border bg-black/80 touch-none select-none cursor-grab active:cursor-grabbing"
                >
                  <img
                    src={sourceUrl}
                    alt="Avatar source crop preview"
                    draggable={false}
                    style={previewTransformStyle}
                    className="h-full w-full object-cover pointer-events-none origin-center"
                  />
                  {/* Circular mask guide */}
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/90"
                    style={{ boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)' }}
                  />
                </div>

                {/* Controls */}
                <div className="space-y-3 rounded-xl border border-border bg-secondary/35 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy || transform.zoom <= 1}
                      aria-label="Zoom out"
                      onClick={() => handleZoomStep(-0.15)}
                    >
                      <ZoomOut className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={0.05}
                      value={transform.zoom}
                      disabled={isBusy}
                      aria-label="Avatar zoom level"
                      onChange={(e) => {
                        const nextZoom = Number(e.target.value);
                        setTransform((prev) => ({
                          ...prev,
                          zoom: nextZoom,
                          offsetX: clampTransformOffset(prev.offsetX, nextZoom),
                          offsetY: clampTransformOffset(prev.offsetY, nextZoom),
                        }));
                      }}
                      className="flex-1 accent-primary cursor-pointer"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy || transform.zoom >= 3}
                      aria-label="Zoom in"
                      onClick={() => handleZoomStep(0.15)}
                    >
                      <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <span className="w-11 text-right font-mono text-xs text-muted-foreground tabular-nums">
                      {transform.zoom.toFixed(1)}×
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleRotate(-90)}
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Rotate left</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleRotate(90)}
                    >
                      <RotateCw className="h-4 w-4" aria-hidden="true" />
                      <span>Rotate right</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isBusy}
                      onClick={handleResetTransform}
                    >
                      Reset positioning
                    </Button>
                  </div>
                </div>
              </div>

              {/* Source Thumbnail + All 5 Required Avatar Sizes */}
              <div className="md:col-span-6 space-y-4">
                <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/25 p-3">
                  <img
                    src={sourceUrl}
                    alt="Original source thumbnail"
                    className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">Source image preview</p>
                    <p className="text-[11px] text-muted-foreground">
                      Rotation: <span className="font-mono">{transform.rotation}°</span> · Original
                      file stays private to this browser preview.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground">
                      Cropped preview at all required sizes
                    </p>
                    <span className="font-mono text-[11px] text-muted-foreground">5 sizes</span>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-4">
                    {AVATAR_PREVIEW_SIZES.slice(0, 4).map((px) => (
                      <div key={px} className="flex flex-col items-center gap-1.5">
                        <Avatar src={previewUrl || sourceUrl} name={safeName} size={px} />
                        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {px}px
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col items-center gap-1.5 border-t border-border pt-4">
                    <Avatar src={previewUrl || sourceUrl} name={safeName} size={200} />
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      200px
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isBusy && (
              <div className="space-y-1.5">
                <Progress value={progressValue} />
                <p className="text-xs text-muted-foreground">
                  {state === 'uploading' ? 'Uploading preview image...' : 'Processing circular crop...'}
                </p>
              </div>
            )}

            <ImageStateNotice state={state} kind="avatar" detail={errorDetail} />

            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  disabled={isBusy}
                  onChange={(e) => setSimulateFailure(e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-destructive"
                />
                <span>Simulate upload failure (QA preview)</span>
              </label>

              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={handleCancelEditor}
                >
                  Cancel editing
                </Button>
                <Button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleConfirmCrop()}
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{state === 'uploading' ? 'Uploading...' : 'Processing...'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Confirm crop</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </AdaptiveModal>
    </div>
  );
}
