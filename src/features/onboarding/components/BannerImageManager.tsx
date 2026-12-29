import * as React from 'react';
import {
  Check,
  ImagePlus,
  Loader2,
  Move,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BANNER_RECOMMENDED_HEIGHT,
  BANNER_RECOMMENDED_WIDTH,
  DEFAULT_IMAGE_TRANSFORM,
  clampTransformOffset,
  formatBytes,
  readFileAsDataUrl,
  renderCroppedBanner,
  runMockImageUploadPipeline,
  validateProfileImageFile,
  type ImageTransform,
  type ImageUploadState,
} from '@/src/features/onboarding/lib/profileImages';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Progress, SafeImage } from '@/src/components/ui/controls';
import { ImageStateNotice } from '@/src/features/onboarding/components/ImageStateNotice';
import { cn } from '@/src/lib/utils';

interface BannerImageManagerProps {
  value: string;
  displayName: string;
  onChange: (nextUrl: string) => void;
  disabled?: boolean;
}

export function BannerImageManager({
  value,
  displayName,
  onChange,
  disabled = false,
}: BannerImageManagerProps) {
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

  const [editorOpen, setEditorOpen] = React.useState(false);
  const [sourceUrl, setSourceUrl] = React.useState<string | null>(null);
  const [fileMeta, setFileMeta] = React.useState<{ typeLabel: string; sizeLabel: string } | null>(null);
  const [transform, setTransform] = React.useState<ImageTransform>(DEFAULT_IMAGE_TRANSFORM);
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
      setTransform(DEFAULT_IMAGE_TRANSFORM);
      setErrorDetail(null);
      setState('selected');
      setEditorOpen(true);
    } catch {
      setState('failed');
      setErrorDetail('Could not read the selected banner image.');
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
    setFileMeta({ typeLabel: 'Current banner', sizeLabel: '3:1 frame' });
    setTransform(DEFAULT_IMAGE_TRANSFORM);
    setErrorDetail(null);
    setState('selected');
    setEditorOpen(true);
  };

  const handleCancelEditor = () => {
    if (isBusy) return;
    setEditorOpen(false);
    setSourceUrl(null);
    setFileMeta(null);
    setTransform(DEFAULT_IMAGE_TRANSFORM);
    setErrorDetail(null);
    setState(value ? 'success' : 'empty');
  };

  const handleSaveBanner = async () => {
    if (!sourceUrl || isBusy) return;
    setErrorDetail(null);
    setProgressValue(20);

    try {
      const croppedBanner = await renderCroppedBanner(sourceUrl, transform, 1200, 400);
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
        setErrorDetail('Mock banner upload failed. Uncheck "Simulate upload failure" or retry.');
        return;
      }

      onChange(croppedBanner);
      setEditorOpen(false);
      setSourceUrl(null);
      setFileMeta(null);
      setTransform(DEFAULT_IMAGE_TRANSFORM);
      setSimulateFailure(false);
      setProgressValue(0);
    } catch {
      setState('failed');
      setProgressValue(0);
      setErrorDetail('Could not process the selected banner image. Try another file.');
    }
  };

  const handleRemove = () => {
    if (disabled || isBusy) return;
    onChange('');
    setErrorDetail(null);
    setState('removed');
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
    transform: `translate(${transform.offsetX * 100}%, ${transform.offsetY * 100}%) scale(${transform.zoom})`,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Cover / banner image (optional)</h3>
          <p className="text-xs text-muted-foreground">
            Recommended 3:1 aspect ratio ({BANNER_RECOMMENDED_WIDTH} × {BANNER_RECOMMENDED_HEIGHT} px).
            JPG, JPEG, PNG, or WebP up to 5 MB.
          </p>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">3:1 · 1500 × 500 px</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(e) => void handleSelectedFile(e.target.files?.[0])}
        className="sr-only"
        aria-label="Upload cover banner image"
        disabled={disabled || isBusy}
      />

      {/* Responsive 3:1 Banner Preview + Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !isBusy) setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        className={cn(
          'overflow-hidden rounded-2xl border border-dashed transition-colors',
          isDraggingOver
            ? 'border-primary bg-primary/10'
            : 'border-border bg-secondary/25',
        )}
      >
        <div className="aspect-[3/1] w-full bg-secondary/60 relative overflow-hidden">
          {value ? (
            <SafeImage
              src={value}
              alt={`${safeName} cover banner preview`}
              fallbackTitle="No banner uploaded"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-muted-foreground">
              <ImagePlus className="h-6 w-6 opacity-65" aria-hidden="true" />
              <p className="text-xs font-medium text-foreground">
                {isDraggingOver ? 'Drop image to frame your banner' : 'No cover banner uploaded'}
              </p>
              <p className="hidden sm:block text-[11px] text-muted-foreground">
                Drag a 3:1 image here or browse your device
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card/80 p-3">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              disabled={disabled || isBusy}
              onClick={handleOpenBrowse}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{value ? 'Replace banner' : 'Upload banner'}</span>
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
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Adjust position</span>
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
          <span className="font-mono text-[11px] text-muted-foreground">Aspect 3:1</span>
        </div>
      </div>

      <ImageStateNotice state={state} kind="banner" detail={errorDetail} />

      {/* Interactive 3:1 Banner Editor Modal */}
      <AdaptiveModal
        open={editorOpen}
        onOpenChange={(next) => {
          if (!next) handleCancelEditor();
        }}
        title="Edit cover banner"
        description="Recommended 3:1 ratio (1500 × 500 px). Drag to frame the visible region across desktop, tablet, and mobile."
        maxWidthClass="max-w-3xl"
      >
        {sourceUrl && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                <Move className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Drag banner to reposition</span>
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
              className="relative aspect-[3/1] w-full overflow-hidden rounded-xl border border-border bg-black/80 touch-none select-none cursor-grab active:cursor-grabbing"
            >
              <img
                src={sourceUrl}
                alt="Banner crop editor preview"
                draggable={false}
                style={previewTransformStyle}
                className="h-full w-full object-cover pointer-events-none origin-center"
              />
              {/* Rule-of-thirds subtle framing lines */}
              <div className="pointer-events-none absolute inset-0 border border-white/25 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="border border-white/10" />
                ))}
              </div>
            </div>

            {/* Zoom & Reset */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-secondary/35 p-3.5">
              <div className="flex flex-1 min-w-[200px] items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy || transform.zoom <= 1}
                  aria-label="Zoom out banner"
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
                  aria-label="Banner zoom level"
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
                  aria-label="Zoom in banner"
                  onClick={() => handleZoomStep(0.15)}
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </Button>
                <span className="w-11 text-right font-mono text-xs text-muted-foreground tabular-nums">
                  {transform.zoom.toFixed(1)}×
                </span>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isBusy}
                onClick={() => setTransform(DEFAULT_IMAGE_TRANSFORM)}
              >
                Reset positioning
              </Button>
            </div>

            {isBusy && (
              <div className="space-y-1.5">
                <Progress value={progressValue} />
                <p className="text-xs text-muted-foreground">
                  {state === 'uploading' ? 'Uploading preview banner...' : 'Processing 3:1 crop...'}
                </p>
              </div>
            )}

            <ImageStateNotice state={state} kind="banner" detail={errorDetail} />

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
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleSaveBanner()}
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{state === 'uploading' ? 'Uploading...' : 'Processing...'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Save changes</span>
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
