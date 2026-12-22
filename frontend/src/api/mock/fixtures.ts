import type {
  AnnotationData,
  Folder,
  Frame,
  Job,
  Label,
  Project,
  Task,
  User,
} from '../../domain';

/**
 * Sanitized fixtures derived from docs/cvat/samples/*.json.
 */

export const MOCK_USER: User = {
  id: 1,
  username: 'acmeai',
  firstName: '',
  lastName: '',
  email: 'acmeai@acme.com',
  isStaff: true,
  isSuperuser: true,
  isActive: true,
};

export const MOCK_PROJECTS: Project[] = [
  {
    id: 1,
    name: 'test',
    owner: MOCK_USER,
    assignee: null,
    status: 'annotation',
    createdDate: '2026-12-07T07:08:49.161887Z',
    updatedDate: '2026-12-21T07:33:36.361277Z',
    dimension: '2d',
    organizationId: null,
    taskSubsets: ['Test'],
  },
];

export const MOCK_FOLDERS: Folder[] = [
  {
    id: 'folder-1',
    name: 'Sample Batch',
    projectId: 1,
    parentId: null,
    taskCount: 1,
  },
];

export const MOCK_TASKS: Task[] = [
  {
    id: 2,
    name: 'sample_test_task',
    projectId: 1,
    projectName: 'test',
    owner: MOCK_USER,
    assignee: null,
    status: 'annotation',
    createdDate: '2026-12-21T07:44:23.925692Z',
    updatedDate: '2026-12-21T07:46:10.023610Z',
    segmentSize: 2,
    overlap: 0,
    size: 2,
    folderId: 'folder-1',
  },
];

export const MOCK_JOBS: Job[] = [
  {
    id: 2,
    taskId: 2,
    taskName: 'sample_test_task',
    projectId: 1,
    projectName: 'test',
    assignee: null,
    status: 'annotation',
    stage: 'annotation',
    frameCount: 2,
    startFrame: 0,
    stopFrame: 1,
    dimension: '2d',
  },
];

export const MOCK_LABELS: Label[] = [
  {
    id: 2,
    name: 'car',
    color: '#2080c0',
    type: 'any',
    taskId: 2,
    projectId: 1,
    attributes: [
      {
        id: 1,
        name: 'color',
        mutable: false,
        inputType: 'text',
        defaultValue: '',
        values: [''],
      },
    ],
  },
  {
    id: 3,
    name: 'person',
    color: '#c06060',
    type: 'any',
    taskId: 2,
    projectId: 1,
    attributes: [],
  },
];

export const MOCK_FRAMES: Record<number, Frame[]> = {
  2: [
    {
      index: 0,
      name: 'chuttersnap-CATZGyxjzHk-unsplash.jpg',
      width: 2992,
      height: 3992,
      deleted: false,
    },
    {
      index: 1,
      name: 'derek-lee-C031beKcwdQ-unsplash.jpg',
      width: 2824,
      height: 3765,
      deleted: false,
    },
  ],
};

export const MOCK_ANNOTATIONS: Record<number, AnnotationData> = {
  2: {
    version: 0,
    shapes: [
      {
        id: 3,
        labelId: 2,
        type: 'rectangle',
        frame: 0,
        group: 0,
        source: 'manual',
        score: 1.0,
        occluded: false,
        outside: false,
        zOrder: 0,
        rotation: 0.0,
        points: [826.0806952602907, 1344.5818367994543, 945.3818428710711, 1583.184132021017],
        attributes: [{ specId: 1, value: 'white' }],
      },
      {
        id: 4,
        labelId: 3,
        type: 'polygon',
        frame: 1,
        group: 0,
        source: 'manual',
        score: 1.0,
        occluded: false,
        outside: false,
        zOrder: 0,
        rotation: 0.0,
        points: [
          2643.35546875, 2436.498046875, 2582.7701975362725, 2458.135718492049,
          2587.0977836141974, 2510.066751427141, 2578.4426114583475, 2587.9633008297824,
          2639.0288165492893, 2678.842608466195, 2682.304677328535, 2661.5322641544954,
          2673.649505172685, 2570.6529565180826, 2695.287435562306, 2544.6874400505367,
          2669.3219190947602, 2497.083993193366, 2677.97709125061, 2462.463304569974,
        ],
        attributes: [],
      },
    ],
  },
};
