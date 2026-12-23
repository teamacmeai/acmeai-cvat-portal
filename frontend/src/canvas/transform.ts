export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface ViewportState {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface ZoomLimits {
  minScale: number;
  maxScale: number;
}

export const DEFAULT_ZOOM_LIMITS: ZoomLimits = {
  minScale: 0.05,
  maxScale: 40,
};

/**
 * Convert a point in image pixel coordinates to screen (stage) coordinates.
 */
export function imageToScreen(point: Point, viewport: ViewportState): Point {
  return {
    x: point.x * viewport.scale + viewport.offsetX,
    y: point.y * viewport.scale + viewport.offsetY,
  };
}

/**
 * Convert a point in screen (stage) coordinates to image pixel coordinates.
 */
export function screenToImage(point: Point, viewport: ViewportState): Point {
  return {
    x: (point.x - viewport.offsetX) / viewport.scale,
    y: (point.y - viewport.offsetY) / viewport.scale,
  };
}

/**
 * Clamp scale within [minScale, maxScale].
 */
export function clampScale(
  scale: number,
  limits: ZoomLimits = DEFAULT_ZOOM_LIMITS,
): number {
  return Math.min(limits.maxScale, Math.max(limits.minScale, scale));
}

/**
 * Clamp viewport scale and pan offsets so the image cannot be panned completely off-screen.
 * Keeps at least a small margin of the image visible or centers it when smaller than the stage.
 */
export function clampViewport(
  viewport: ViewportState,
  imageSize: Size,
  stageSize: Size,
  limits: ZoomLimits = DEFAULT_ZOOM_LIMITS,
): ViewportState {
  const scale = clampScale(viewport.scale, limits);
  const scaledW = imageSize.width * scale;
  const scaledH = imageSize.height * scale;

  const minVisible = 40;
  const minOffsetX = Math.min(stageSize.width - scaledW, minVisible - scaledW);
  const maxOffsetX = Math.max(0, stageSize.width - minVisible);
  const minOffsetY = Math.min(stageSize.height - scaledH, minVisible - scaledH);
  const maxOffsetY = Math.max(0, stageSize.height - minVisible);

  return {
    scale,
    offsetX: Math.min(maxOffsetX, Math.max(minOffsetX, viewport.offsetX)),
    offsetY: Math.min(maxOffsetY, Math.max(minOffsetY, viewport.offsetY)),
  };
}

/**
 * Zoom the viewport by `nextScale` while keeping the image point under `anchor` (in screen coordinates) fixed.
 */
export function zoomAtPoint(
  viewport: ViewportState,
  anchor: Point,
  nextScale: number,
  limits: ZoomLimits = DEFAULT_ZOOM_LIMITS,
): ViewportState {
  const clampedScale = clampScale(nextScale, limits);
  const imagePoint = screenToImage(anchor, viewport);

  return {
    scale: clampedScale,
    offsetX: anchor.x - imagePoint.x * clampedScale,
    offsetY: anchor.y - imagePoint.y * clampedScale,
  };
}

/**
 * Compute a centered viewport that fits `imageSize` inside `stageSize` with optional padding.
 */
export function fitToScreen(
  imageSize: Size,
  stageSize: Size,
  padding = 24,
  limits: ZoomLimits = DEFAULT_ZOOM_LIMITS,
): ViewportState {
  if (
    imageSize.width <= 0 ||
    imageSize.height <= 0 ||
    stageSize.width <= 0 ||
    stageSize.height <= 0
  ) {
    return { scale: 1, offsetX: 0, offsetY: 0 };
  }

  const availW = Math.max(1, stageSize.width - padding * 2);
  const availH = Math.max(1, stageSize.height - padding * 2);
  const rawScale = Math.min(availW / imageSize.width, availH / imageSize.height);
  const scale = clampScale(rawScale, limits);

  const offsetX = (stageSize.width - imageSize.width * scale) / 2;
  const offsetY = (stageSize.height - imageSize.height * scale) / 2;

  return { scale, offsetX, offsetY };
}
