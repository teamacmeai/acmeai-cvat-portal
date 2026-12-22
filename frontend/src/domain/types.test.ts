import { describe, expect, it } from 'vitest';
import type { AnnotationApi } from '../api/AnnotationApi';
import {
  isBoxShape,
  isPolygonShape,
  type BoxShape,
  type PolygonShape,
  type Shape,
} from './types';

describe('domain types', () => {
  it('distinguishes box and polygon shapes with type guards', () => {
    const box: BoxShape = {
      id: 1,
      type: 'rectangle',
      labelId: 10,
      frame: 0,
      points: [10, 20, 110, 220],
      zOrder: 0,
      rotation: 0,
      occluded: false,
      outside: false,
      group: 0,
      source: 'manual',
      attributes: [{ specId: 1, value: 'true' }],
    };

    const polygon: PolygonShape = {
      id: null,
      clientId: 'tmp-1',
      type: 'polygon',
      labelId: 11,
      frame: 0,
      points: [0, 0, 50, 0, 50, 50],
      zOrder: 1,
      rotation: 0,
      occluded: false,
      outside: false,
      group: null,
      source: 'manual',
      attributes: [],
    };

    const shapes: Shape[] = [box, polygon];
    expect(shapes.filter(isBoxShape)).toHaveLength(1);
    expect(shapes.filter(isPolygonShape)).toHaveLength(1);
    expect(isBoxShape(box)).toBe(true);
    expect(isPolygonShape(box)).toBe(false);
    expect(isPolygonShape(polygon)).toBe(true);
  });

  it('preserves unknown CVAT fields on shapes', () => {
    const shape: BoxShape = {
      id: 42,
      type: 'rectangle',
      labelId: 1,
      frame: 0,
      points: [0, 0, 10, 10],
      zOrder: 0,
      rotation: 0,
      occluded: false,
      outside: false,
      group: 0,
      source: 'manual',
      attributes: [],
      unknownFields: { elements: [{ id: 99 }] },
    };

    expect(shape.unknownFields).toEqual({ elements: [{ id: 99 }] });
  });

  it('allows typing an AnnotationApi implementation', () => {
    const apiMethods: Array<keyof AnnotationApi> = [
      'login',
      'logout',
      'getCurrentUser',
      'listProjects',
      'getProject',
      'listFolders',
      'listTasks',
      'getTask',
      'listJobs',
      'getJob',
      'updateJobStatus',
      'listLabels',
      'getJobFrames',
      'getFrameImageUrl',
      'getAnnotations',
      'saveAnnotations',
    ];

    expect(apiMethods).toHaveLength(16);
  });
});
