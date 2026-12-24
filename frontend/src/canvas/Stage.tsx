import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Image as KonvaImage, Layer, Stage as KonvaStage } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import {
  DEFAULT_ZOOM_LIMITS,
  clampScale,
  clampViewport,
  fitToScreen,
  zoomAtPoint,
  type Size,
  type ViewportState,
  type ZoomLimits,
} from './transform';

const ZOOM_STEP_FACTOR = 1.1;

export interface ImageStageProps {
  image: HTMLImageElement | null;
  imageSize?: Size;
  limits?: ZoomLimits;
  padding?: number;
  viewport?: ViewportState;
  onViewportChange?: (viewport: ViewportState) => void;
  className?: string;
  children?: ReactNode;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

/**
 * Pure helper to compute a centered 100% (1:1 image pixel) viewport.
 */
function actualSizeViewport(
  imageSize: Size,
  stageSize: Size,
  limits: ZoomLimits = DEFAULT_ZOOM_LIMITS,
): ViewportState {
  const scale = clampScale(1, limits);
  return {
    scale,
    offsetX: (stageSize.width - imageSize.width * scale) / 2,
    offsetY: (stageSize.height - imageSize.height * scale) / 2,
  };
}

export function ImageStage({
  image,
  imageSize: imageSizeProp,
  limits = DEFAULT_ZOOM_LIMITS,
  padding = 24,
  viewport: controlledViewport,
  onViewportChange,
  className,
  children,
}: ImageStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<Size>({ width: 0, height: 0 });
  const [internalViewport, setInternalViewport] = useState<ViewportState>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  });
  const [isSpaceDown, setIsSpaceDown] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const imageSize: Size = useMemo(
    () =>
      imageSizeProp ?? {
        width: image?.naturalWidth ?? 0,
        height: image?.naturalHeight ?? 0,
      },
    [image, imageSizeProp],
  );

  const viewport = controlledViewport ?? internalViewport;

  const commitViewport = useCallback(
    (next: ViewportState) => {
      const clamped =
        imageSize.width > 0 && imageSize.height > 0 && stageSize.width > 0 && stageSize.height > 0
          ? clampViewport(next, imageSize, stageSize, limits)
          : next;
      if (controlledViewport === undefined) {
        setInternalViewport(clamped);
      }
      onViewportChange?.(clamped);
    },
    [controlledViewport, imageSize, limits, onViewportChange, stageSize],
  );

  // Track container dimensions
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      setStageSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };

    updateSize();

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-fit when image changes and stage has dimensions
  useEffect(() => {
    if (
      controlledViewport !== undefined ||
      imageSize.width <= 0 ||
      imageSize.height <= 0 ||
      stageSize.width <= 0 ||
      stageSize.height <= 0
    ) {
      return;
    }
    setInternalViewport(fitToScreen(imageSize, stageSize, padding, limits));
  }, [controlledViewport, image, imageSize, stageSize, padding, limits]);

  // Track Space key for space-drag panning
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isEditableTarget(e.target)) {
        e.preventDefault();
        setIsSpaceDown(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpaceDown(false);
      }
    };
    const onBlur = () => {
      setIsSpaceDown(false);
      setIsPanning(false);
      panStartRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const handleFit = useCallback(() => {
    if (imageSize.width <= 0 || imageSize.height <= 0) return;
    commitViewport(fitToScreen(imageSize, stageSize, padding, limits));
  }, [commitViewport, imageSize, limits, padding, stageSize]);

  const handleActualSize = useCallback(() => {
    if (imageSize.width <= 0 || imageSize.height <= 0) return;
    commitViewport(actualSizeViewport(imageSize, stageSize, limits));
  }, [commitViewport, imageSize, limits, stageSize]);

  const handleWheel = useCallback(
    (e: KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault();
      const stage = e.target.getStage();
      if (!stage) return;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const factor = e.evt.deltaY < 0 ? ZOOM_STEP_FACTOR : 1 / ZOOM_STEP_FACTOR;
      const next = zoomAtPoint(viewport, pointer, viewport.scale * factor, limits);
      commitViewport(next);
    },
    [commitViewport, limits, viewport],
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const isMiddleButton = e.button === 1;
      const isSpaceLeftDrag = e.button === 0 && isSpaceDown;
      if (!isMiddleButton && !isSpaceLeftDrag) return;

      e.preventDefault();
      setIsPanning(true);
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        offsetX: viewport.offsetX,
        offsetY: viewport.offsetY,
      };
    },
    [isSpaceDown, viewport.offsetX, viewport.offsetY],
  );

  useEffect(() => {
    if (!isPanning) return;

    const onMouseMove = (e: MouseEvent) => {
      const start = panStartRef.current;
      if (!start) return;
      commitViewport({
        scale: viewport.scale,
        offsetX: start.offsetX + (e.clientX - start.clientX),
        offsetY: start.offsetY + (e.clientY - start.clientY),
      });
    };

    const onMouseUp = () => {
      setIsPanning(false);
      panStartRef.current = null;
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [commitViewport, isPanning, viewport.scale]);

  const cursor = isPanning ? 'grabbing' : isSpaceDown ? 'grab' : 'default';

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        style={{ width: '100%', height: '100%', cursor }}
      >
        {stageSize.width > 0 && stageSize.height > 0 && (
          <KonvaStage
            width={stageSize.width}
            height={stageSize.height}
            onWheel={handleWheel}
          >
            <Layer>
              {image && (
                <KonvaImage
                  image={image}
                  x={viewport.offsetX}
                  y={viewport.offsetY}
                  width={imageSize.width * viewport.scale}
                  height={imageSize.height * viewport.scale}
                  listening={false}
                />
              )}
            </Layer>
            {children}
          </KonvaStage>
        )}
      </div>

      <div
        style={{
          position: 'absolute',
          right: 12,
          bottom: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 8px',
          borderRadius: 6,
          background: 'rgba(15, 23, 42, 0.85)',
          color: '#f8fafc',
          fontSize: 12,
        }}
      >
        <span data-testid="zoom-readout">{Math.round(viewport.scale * 100)}%</span>
        <button type="button" onClick={handleFit}>
          Fit
        </button>
        <button type="button" onClick={handleActualSize}>
          100%
        </button>
      </div>
    </div>
  );
}
