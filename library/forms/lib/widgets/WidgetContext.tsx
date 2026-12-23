// SPDX-License-Identifier: Apache-2.0

import type {FormUpdateData, ValuesObject} from '@faims3/data-model';
import lodashIsEqual from 'lodash/isEqual';
import {
  createContext,
  useContext,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type {FaimsForm} from '../formModule/types';
import {ConditionValuesContext} from '../formModule/types';
import type {WidgetContextValue, WidgetFormSource} from './contextTypes';

export type {
  WidgetContextValue,
  WidgetFormSource,
  WidgetRecordReader,
} from './contextTypes';

const WidgetContext = createContext<WidgetContextValue | null>(null);

/**
 * Provide the widget context to a form or record view subtree.
 */
export const WidgetContextProvider = ({
  value,
  children,
}: {
  value: WidgetContextValue;
  children: ReactNode;
}) => <WidgetContext.Provider value={value}>{children}</WidgetContext.Provider>;

/**
 * Read the current widget context.
 *
 * @throws when called outside a {@link WidgetContextProvider}
 */
export function useWidgetContext(): WidgetContextValue {
  const value = useContext(WidgetContext);
  if (!value) {
    throw new Error(
      'useWidgetContext must be used inside WidgetContextProvider'
    );
  }
  return value;
}

/**
 * Wrap a TanStack form store as a {@link WidgetFormSource}.
 *
 * In this TanStack version `subscribe` returns an object, so cleanup calls
 * `unsubscribe()`.
 *
 * @param form - TanStack form instance
 */
export function createTanStackWidgetFormSource(
  form: FaimsForm
): WidgetFormSource {
  return {
    subscribe(listener) {
      const sub = form.store.subscribe(listener);
      return () => sub.unsubscribe();
    },
    getValues() {
      return (form.store.state.values ?? {}) as FormUpdateData;
    },
  };
}

/**
 * Static form source for the record view, where values do not change.
 *
 * @param values - Snapshot of form data
 */
export function createStaticWidgetFormSource(
  values: FormUpdateData
): WidgetFormSource {
  return {
    subscribe() {
      return () => undefined;
    },
    getValues() {
      return values;
    },
  };
}

/**
 * Subscribe to a slice of the live form values.
 *
 * The cached snapshot is required: returning a new object every time makes
 * React loop forever.
 *
 * @param selector - Reads the slice from current form values
 * @param isEqual - Equality check used to reuse the previous snapshot
 */
export function useWidgetSelector<T>(
  selector: (values: Readonly<FormUpdateData>) => T,
  isEqual: (a: T, b: T) => boolean = lodashIsEqual
): T {
  const {form} = useWidgetContext();
  const last = useRef<{value: T} | null>(null);
  const getSnapshot = () => {
    const next = selector(form.getValues());
    if (last.current && isEqual(last.current.value, next)) {
      return last.current.value;
    }
    last.current = {value: next};
    return next;
  };
  return useSyncExternalStore(form.subscribe, getSnapshot, getSnapshot);
}

/**
 * Live `data` value of one field on the current form.
 *
 * @param fieldId - Field storage id
 */
export function useWidgetFieldValue(fieldId: string): unknown {
  return useWidgetSelector(values => values[fieldId]?.data);
}

/**
 * Condition-value bag: sibling field values plus parent, related and metadata
 * values. In the editor this bag is already debounced by about 150 ms.
 */
export function useWidgetResolvedValues(): ValuesObject {
  return useContext(ConditionValuesContext);
}
