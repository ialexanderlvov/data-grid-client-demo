import type { RowData, TableOptions } from '@tanstack/react-table';

import type { GroupedColumnMode } from '../DataGrid.props';

/**
 * Top-level feature toggles `useDataGrid()` exposes as discoverable
 * named options. Each one is merged into TanStack's `TableOptions` only
 * when explicitly set, so leaving an entry `undefined` doesn't clobber
 * the consumer's matching key inside the passthrough `options`.
 */
export type FeatureFlagOverrides = {
	enableColumnPinning?: boolean;
	enableColumnResizing?: boolean;
	enableHiding?: boolean;
	enableSorting?: boolean;
	enableRowSelection?: boolean;
	enableFilters?: boolean;
	enableExpanding?: boolean;
	enableGrouping?: boolean;
	groupedColumnMode?: GroupedColumnMode;
};

const allUndefined = (o: FeatureFlagOverrides): boolean =>
	o.enableColumnPinning === undefined &&
	o.enableColumnResizing === undefined &&
	o.enableHiding === undefined &&
	o.enableSorting === undefined &&
	o.enableRowSelection === undefined &&
	o.enableFilters === undefined &&
	o.enableExpanding === undefined &&
	o.enableGrouping === undefined &&
	o.groupedColumnMode === undefined;

/**
 * Merge the top-level feature toggles into a TanStack `TableOptions`
 * shape. Returns the input `options` reference unchanged when every
 * override is `undefined`, so a downstream `useMemo` keyed on this
 * result can short-circuit and skip recomputation.
 *
 * Overrides win over keys already present in `options`: this lets the
 * consumer pass an `options` baseline and then flip individual features
 * via the named props without having to spread their own object.
 */
export const mergeTableOptions = <TData extends RowData>(
	options: Partial<TableOptions<TData>> | undefined,
	overrides: FeatureFlagOverrides,
): Partial<TableOptions<TData>> | undefined => {
	if (allUndefined(overrides)) return options;
	return {
		...options,
		...(overrides.enableColumnPinning !== undefined && { enableColumnPinning: overrides.enableColumnPinning }),
		...(overrides.enableColumnResizing !== undefined && { enableColumnResizing: overrides.enableColumnResizing }),
		...(overrides.enableHiding !== undefined && { enableHiding: overrides.enableHiding }),
		...(overrides.enableSorting !== undefined && { enableSorting: overrides.enableSorting }),
		...(overrides.enableRowSelection !== undefined && { enableRowSelection: overrides.enableRowSelection }),
		...(overrides.enableFilters !== undefined && { enableFilters: overrides.enableFilters }),
		...(overrides.enableExpanding !== undefined && { enableExpanding: overrides.enableExpanding }),
		...(overrides.enableGrouping !== undefined && { enableGrouping: overrides.enableGrouping }),
		...(overrides.groupedColumnMode !== undefined && { groupedColumnMode: overrides.groupedColumnMode }),
	};
};
