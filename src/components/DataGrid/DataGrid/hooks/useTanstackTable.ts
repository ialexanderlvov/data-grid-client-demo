/* eslint-disable react-hooks/incompatible-library */
'use no memo';

import { useMemo } from 'react';
import {
	type ColumnDef,
	type RowData,
	type TableOptions,
	getCoreRowModel,
	getExpandedRowModel,
	getFilteredRowModel,
	getGroupedRowModel,
	getSortedRowModel,
	useReactTable,
} from '@tanstack/react-table';

import {
	prependSystemColumns,
	shouldInjectExpandColumn,
	shouldInjectSelectColumn,
	withSystemColumnPinning,
} from '../utils/injectSystemColumns';

export type UseTanstackTableProps<TData extends RowData> = {
	data: TData[];
	columns: ColumnDef<TData>[];
	options?: Omit<Partial<TableOptions<TData>>, 'data' | 'columns' | 'getCoreRowModel'>;
	/**
	 * Opt out of the auto-injected expand-toggle column. With this set to
	 * `false`, `enableExpanding` still wires up TanStack's expand state +
	 * APIs — the consumer is then expected to place a toggle inside one
	 * of their own column cells (the exported `<RowExpandToggle row={row} />`
	 * is the ergonomic option; calling `row.getToggleExpandedHandler()`
	 * works too). @default true
	 */
	injectExpandColumn?: boolean;
};

/**
 * Internal `useReactTable` wrapper used by `useDataGrid()`. It does four
 * things on top of the bare TanStack call:
 *
 * 1. Pre-registers every row model we may need (sorted / filtered /
 *    expanded / grouped). Each is a no-op until the matching feature
 *    flag flips, so it's cheap to always include and avoids a
 *    "registered too late" footgun when a consumer enables a feature
 *    after first render.
 * 2. Auto-injects the system-managed select + expand columns at the
 *    head of the column list when the corresponding feature is on (and,
 *    for expand, `injectExpandColumn` hasn't been turned off).
 * 3. Pins those system columns to the left via `initialState` so they
 *    stay visible during horizontal scroll, without fighting any
 *    consumer-driven pin changes at runtime.
 * 4. Raises TanStack's stock `minSize` (20px) to 100px so columns
 *    don't collapse below readable widths. Per-column `minSize` /
 *    `options.defaultColumn.minSize` still wins.
 *
 * Every feature flag defaults to `false` here and is enabled
 * exclusively through `options`; the spread below puts consumer options
 * after our defaults so theirs wins.
 */
export const useTanstackTable = <TData extends RowData>({
	data,
	columns,
	options,
	injectExpandColumn = true,
}: UseTanstackTableProps<TData>) => {
	const includeSelect = shouldInjectSelectColumn(options);
	const includeExpand = shouldInjectExpandColumn(options, injectExpandColumn);

	const finalColumns = useMemo<ColumnDef<TData>[]>(
		() => prependSystemColumns(columns, includeSelect, includeExpand),
		[columns, includeSelect, includeExpand],
	);

	const finalInitialState = useMemo<TableOptions<TData>['initialState'] | undefined>(
		() => withSystemColumnPinning<TData>(options?.initialState, includeSelect, includeExpand),
		[includeSelect, includeExpand, options?.initialState],
	);

	const table = useReactTable<TData>({
		data,
		columns: finalColumns,
		getCoreRowModel: getCoreRowModel(),
		// Always-on; a no-op without `enableSorting`. Under
		// `manualSorting: true` the model accessor short-circuits to the
		// pre-sorted core rows, so registering it here is safe in both
		// client-side and server-side modes.
		getSortedRowModel: getSortedRowModel(),
		// Same pattern as sorting: always registered, no-op without
		// `enableFilters` (`column.getCanFilter()` returns false so the
		// filter UI never renders). With `manualFiltering: true` the
		// model accessor returns pre-filtered core rows untouched, so
		// the consumer's server response wins.
		getFilteredRowModel: getFilteredRowModel(),
		// Always-on; a no-op without `enableExpanding`. With expansion
		// on, TanStack tracks `expanded` state and `row.getIsExpanded()`
		// / `row.getToggleExpandedHandler()` become useful.
		getExpandedRowModel: getExpandedRowModel(),
		// Always-on; a no-op without `enableGrouping`. With grouping on,
		// TanStack rolls rows up under virtual parent rows keyed by the
		// grouping column's value — and reuses `getExpandedRowModel`
		// above for the per-group expand toggle.
		getGroupedRowModel: getGroupedRowModel(),
		// `'onChange'` makes `header.getSize()` reflect the live drag
		// delta on every move. We don't pay the usual cascade cost:
		// column widths reach cells via CSS variables written on the
		// scroll container (`--col-{id}-size`), the row-level `memo`
		// bails on the stable `row` prop, and the cells never re-render
		// — the browser just recomputes their `calc()` width from the
		// updated variable.
		columnResizeMode: 'onChange',
		enableColumnPinning: false,
		enableColumnResizing: false,
		enableHiding: false,
		enableSorting: false,
		enableRowSelection: false,
		enableFilters: false,
		enableExpanding: false,
		getRowCanExpand: () => true,
		enableGrouping: false,
		...options,
		// `initialState` carries the auto-pin for system columns on top
		// of whatever the consumer passes. Must come AFTER the spread so
		// our override of `columnPinning.left` wins.
		...(finalInitialState !== undefined && { initialState: finalInitialState }),
		defaultColumn: {
			minSize: 100,
			...options?.defaultColumn,
		},
	});

	return table;
};
