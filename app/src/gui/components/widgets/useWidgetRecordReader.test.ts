// SPDX-License-Identifier: Apache-2.0
import {
  Role,
  type CompiledNotebookUiSpec,
  type MinimalRecordMetadata,
  type TokenContents,
} from '@faims3/data-model';
import {renderHook} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {useWidgetRecordReader} from './useWidgetRecordReader';

const mockState = vi.hoisted(() => ({
  token: undefined as TokenContents | undefined,
  dataDb: {} as object | undefined,
  records: [] as MinimalRecordMetadata[],
  lastListArgs: undefined as
    | {
        filterDeleted?: boolean;
        filterFunction?: (rec: MinimalRecordMetadata) => boolean;
      }
    | undefined,
  fieldValues: {loc: {ok: true}} as Record<string, unknown>,
}));

vi.mock('../../../context/store', () => ({
  useAppSelector: () =>
    mockState.token
      ? {parsedToken: mockState.token, username: mockState.token.username}
      : undefined,
}));

vi.mock('../../../utils/database', () => ({
  tryLocalGetDataDb: () => mockState.dataDb,
}));

vi.mock('@faims3/data-model', async importOriginal => {
  const actual = await importOriginal<typeof import('@faims3/data-model')>();
  return {
    ...actual,
    DataEngine: class {
      query = {
        listMinimalRecordMetadata: async (args: {
          filterDeleted?: boolean;
          filterFunction?: (rec: MinimalRecordMetadata) => boolean;
        }) => {
          mockState.lastListArgs = args;
          const records = mockState.records.filter(record => {
            if (args.filterDeleted && record.deleted) {
              return false;
            }
            return args.filterFunction ? args.filterFunction(record) : true;
          });
          return {records, count: records.length};
        },
      };
      hydrated = {
        getFieldValues: async () => mockState.fieldValues,
      };
    },
  };
});

const projectId = 'project-1';
const uiSpec = {fields: {}, views: {}, viewsets: {}} as CompiledNotebookUiSpec;

function record(
  partial: Partial<MinimalRecordMetadata> &
    Pick<MinimalRecordMetadata, 'recordId' | 'createdBy'>
): MinimalRecordMetadata {
  return {
    projectId,
    revisionId: `rev-${partial.recordId}`,
    type: 'form1',
    created: new Date(0),
    updated: new Date(0),
    updatedBy: partial.createdBy,
    conflicts: false,
    deleted: false,
    ...partial,
  };
}

function guestToken(): TokenContents {
  return {
    username: 'guest',
    name: 'Guest',
    server: 'https://example.test',
    exp: Math.floor(Date.now() / 1000) + 3600,
    globalRoles: [],
    resourceRoles: [{resourceId: projectId, role: Role.PROJECT_GUEST}],
  };
}

describe('useWidgetRecordReader', () => {
  beforeEach(() => {
    mockState.token = guestToken();
    mockState.dataDb = {};
    mockState.lastListArgs = undefined;
    mockState.records = [
      record({recordId: 'rec-own', createdBy: 'guest'}),
      record({recordId: 'rec-other', createdBy: 'someone-else'}),
      record({recordId: 'drf-1', createdBy: 'guest'}),
      record({recordId: 'rec-deleted', createdBy: 'guest', deleted: true}),
      record({recordId: 'rec-find', createdBy: 'guest', type: 'form2'}),
    ];
  });

  it('returns undefined until project, spec, token and database are ready', () => {
    mockState.token = undefined;
    const {result} = renderHook(() =>
      useWidgetRecordReader({projectId, uiSpec})
    );
    expect(result.current).toBeUndefined();
  });

  it('hides records the current user is not permitted to see', async () => {
    const {result} = renderHook(() =>
      useWidgetRecordReader({projectId, uiSpec})
    );
    const listed = await result.current!.listRecords({
      formIds: ['form1', 'form2'],
    });
    expect(mockState.lastListArgs?.filterDeleted).toBe(true);
    expect(listed.map(item => item.recordId).sort()).toEqual([
      'rec-find',
      'rec-own',
    ]);
  });

  it('filters listed records to the requested forms', async () => {
    const {result} = renderHook(() =>
      useWidgetRecordReader({projectId, uiSpec})
    );
    const listed = await result.current!.listRecords({formIds: ['form2']});
    expect(listed.map(item => item.recordId)).toEqual(['rec-find']);
  });

  it('holds its identity across renders', () => {
    const {result, rerender} = renderHook(() =>
      useWidgetRecordReader({projectId, uiSpec})
    );
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it('reads field values through the data engine', async () => {
    const {result} = renderHook(() =>
      useWidgetRecordReader({projectId, uiSpec})
    );
    await expect(
      result.current!.getFieldValues({revisionId: 'rev-1', fields: ['loc']})
    ).resolves.toEqual({loc: {ok: true}});
  });
});
