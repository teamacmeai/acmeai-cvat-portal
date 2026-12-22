/**
 * Domain types for the custom CVAT annotation frontend.
 * All shape coordinates are in image pixels. Screen coordinates are never stored here.
 */

export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  isStaff?: boolean;
  isSuperuser?: boolean;
  isActive?: boolean;
}

export type AttributeInputType = 'select' | 'radio' | 'checkbox' | 'number' | 'text';

export interface Attribute {
  id: number;
  name: string;
  mutable: boolean;
  inputType: AttributeInputType;
  defaultValue?: string;
  values: string[];
}

export type LabelType =
  | 'any'
  | 'rectangle'
  | 'polygon'
  | 'polyline'
  | 'points'
  | 'ellipse'
  | 'cuboid'
  | 'mask'
  | 'skeleton'
  | 'tag';

export interface Label {
  id: number;
  name: string;
  color: string;
  type?: LabelType;
  attributes: Attribute[];
  projectId?: number | null;
  taskId?: number | null;
}

export type JobStatus = 'annotation' | 'validation' | 'completed';
export type JobStage = 'annotation' | 'validation' | 'acceptance';

export interface Project {
  id: number;
  name: string;
  owner: User | null;
  assignee: User | null;
  status: JobStatus;
  createdDate: string;
  updatedDate: string;
  dimension?: string | null;
  organizationId?: number | null;
  taskSubsets?: string[];
}

/**
 * App-only grouping entity for organizing tasks within a project.
 */
export interface Folder {
  id: string;
  name: string;
  projectId: number;
  parentId?: string | null;
  taskCount?: number;
}

export interface Task {
  id: number;
  name: string;
  projectId: number | null;
  projectName?: string | null;
  owner: User | null;
  assignee: User | null;
  status: JobStatus;
  createdDate: string;
  updatedDate: string;
  segmentSize?: number;
  overlap?: number | null;
  size?: number;
  /** App-only folder reference */
  folderId?: string | null;
}

export interface Job {
  id: number;
  taskId: number;
  taskName?: string | null;
  projectId: number | null;
  projectName?: string | null;
  assignee: User | null;
  status: JobStatus;
  stage: JobStage;
  frameCount: number;
  startFrame: number;
  stopFrame: number;
  dimension?: string;
}

export interface Frame {
  index: number;
  name: string;
  width: number;
  height: number;
  deleted?: boolean;
}

export interface AttributeValue {
  specId: number;
  value: string;
}

export interface BaseShape {
  /** CVAT server ID; null/undefined for unsaved shapes */
  id: number | null;
  /** App-only stable client ID for local state & command history */
  clientId?: string;
  labelId: number;
  frame: number;
  zOrder: number;
  rotation: number;
  occluded: boolean;
  outside: boolean;
  group: number | null;
  source: string;
  score?: number;
  attributes: AttributeValue[];
  /** Preserved unknown CVAT fields so saving never drops backend data */
  unknownFields?: Record<string, unknown>;
}

/**
 * Bounding box in image pixel coordinates: [x1, y1, x2, y2].
 */
export interface BoxShape extends BaseShape {
  type: 'rectangle';
  points: [number, number, number, number];
}

/**
 * Polygon in image pixel coordinates: flat [x1, y1, x2, y2, ...].
 */
export interface PolygonShape extends BaseShape {
  type: 'polygon';
  points: number[];
}

export type Shape = BoxShape | PolygonShape;

export interface AnnotationData {
  version: number;
  shapes: Shape[];
  /** Preserved unknown CVAT annotation collections (e.g. tags, tracks) */
  unknownTags?: unknown[];
  unknownTracks?: unknown[];
}

export function isBoxShape(shape: Shape): shape is BoxShape {
  return shape.type === 'rectangle';
}

export function isPolygonShape(shape: Shape): shape is PolygonShape {
  return shape.type === 'polygon';
}
