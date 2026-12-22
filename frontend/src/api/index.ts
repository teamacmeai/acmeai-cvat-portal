import type { AnnotationApi } from './AnnotationApi';
import { MockApi } from './mock';
import type { MockApiOptions } from './mock';

export type ApiMode = 'mock' | 'cvat';

export function resolveApiMode(mode?: string): ApiMode {
  return mode === 'cvat' ? 'cvat' : 'mock';
}

export function createAnnotationApi(
  mode: string | undefined = import.meta.env?.VITE_API_MODE,
  mockOptions?: MockApiOptions,
): AnnotationApi {
  const resolved = resolveApiMode(mode);
  if (resolved === 'cvat') {
    throw new Error('CVAT API adapter is not implemented yet (planned for Phase 5).');
  }
  return new MockApi(mockOptions);
}

export type { AnnotationApi } from './AnnotationApi';
export { MockApi } from './mock';
export type { MockApiOptions } from './mock';
