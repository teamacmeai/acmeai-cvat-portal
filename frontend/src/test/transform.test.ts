import { describe, expect, it } from 'vitest';
import {
  clampScale,
  clampViewport,
  fitToScreen,
  imageToScreen,
  screenToImage,
  zoomAtPoint,
  type ViewportState,
} from '../canvas/transform';

describe('canvas coordinate transforms', () => {
  it('round-trips image <-> screen coordinates within 0.01 px', () => {
    const viewports: ViewportState[] = [
      { scale: 1, offsetX: 0, offsetY: 0 },
      { scale: 0.37, offsetX: 123.45, offsetY: -42.5 },
      { scale: 12.8, offsetX: -1500, offsetY: 980.25 },
    ];
    const points = [
      { x: 0, y: 0 },
      { x: 640.5, y: 480.25 },
      { x: 5999, y: 3999 },
    ];

    for (const vp of viewports) {
      for (const pt of points) {
        const screen = imageToScreen(pt, vp);
        const back = screenToImage(screen, vp);
        expect(Math.abs(back.x - pt.x)).toBeLessThan(0.01);
        expect(Math.abs(back.y - pt.y)).toBeLessThan(0.01);
      }
    }
  });

  it('keeps the image point under the cursor fixed when zooming', () => {
    const vp: ViewportState = { scale: 1.5, offsetX: 80, offsetY: -30 };
    const anchor = { x: 420, y: 310 };
    const beforeImg = screenToImage(anchor, vp);

    const zoomedIn = zoomAtPoint(vp, anchor, 3.25);
    const afterImgIn = screenToImage(anchor, zoomedIn);
    expect(afterImgIn.x).toBeCloseTo(beforeImg.x, 6);
    expect(afterImgIn.y).toBeCloseTo(beforeImg.y, 6);

    const zoomedOut = zoomAtPoint(zoomedIn, anchor, 0.5);
    const afterImgOut = screenToImage(anchor, zoomedOut);
    expect(afterImgOut.x).toBeCloseTo(beforeImg.x, 6);
    expect(afterImgOut.y).toBeCloseTo(beforeImg.y, 6);
  });

  it('clamps scale to zoom limits', () => {
    expect(clampScale(0.001, { minScale: 0.1, maxScale: 10 })).toBe(0.1);
    expect(clampScale(50, { minScale: 0.1, maxScale: 10 })).toBe(10);
    expect(clampScale(2.5, { minScale: 0.1, maxScale: 10 })).toBe(2.5);
  });

  it('clamps viewport pan offsets so the image stays partially visible', () => {
    const imageSize = { width: 1000, height: 800 };
    const stageSize = { width: 800, height: 600 };

    const farRight = clampViewport(
      { scale: 1, offsetX: 5000, offsetY: 5000 },
      imageSize,
      stageSize,
    );
    expect(farRight.offsetX).toBeLessThanOrEqual(stageSize.width - 40);
    expect(farRight.offsetY).toBeLessThanOrEqual(stageSize.height - 40);

    const farLeft = clampViewport(
      { scale: 1, offsetX: -5000, offsetY: -5000 },
      imageSize,
      stageSize,
    );
    expect(farLeft.offsetX).toBeGreaterThanOrEqual(40 - imageSize.width);
    expect(farLeft.offsetY).toBeGreaterThanOrEqual(40 - imageSize.height);
  });

  it('fits and centers an image inside the stage', () => {
    const vp = fitToScreen({ width: 2000, height: 1000 }, { width: 1048, height: 648 }, 24);
    expect(vp.scale).toBeCloseTo(0.5, 6);
    expect(vp.offsetX).toBeCloseTo(24, 6);
    expect(vp.offsetY).toBeCloseTo(74, 6);
  });
});
