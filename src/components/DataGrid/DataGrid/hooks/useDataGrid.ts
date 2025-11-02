'use no memo';

import { useMemo, useState, type ReactNode, type RefObject } from 'react';
import type { ColumnDef, Row, RowData, Table, TableOptions } from '@tanstack/react-table';

import type { FocusedCell, NavigationMode } from '../../DataGridBody/hooks/useKeyboardNavigation';
import type { DataGridVirtualization, DataGridVisibleRowRange, GroupedColumnMode } from '../DataGrid.props';
import type { DataGridContextValue } from '../DataGridContext';
import { mergeTableOptions } from '../utils/mergeTableOptions';
import { useColumnSizingVars } from './useColumnSizingVars';
import { useCellInteractionState } from './useCellInteractionState';
import { useFitToWidth, type FitToWidthMode } from './useFitToWidth';
import { useScrollContainerRefBridge } from './useScrollContainerRefBridge';
import { useTanstackTable } from './useTanstackTable';

/**
 * Configuration accepted by `useDataGrid()`. Every field is optional;
 * the only required inputs are `data` and `columns`. Feature flags
 * default to `false`, virtualization defaults to off, fit-to-width
 * defaults to off — call sites opt in by setting the named props.
 *
 * The TanStack passthrough `options` lets callers reach any
 * `TableOptions` field we don't expose at the top level (controlled
 * state, `manualSorting`, `meta`, etc.). Per-feature props win over
 * `options` thanks to the merge in `mergeTableOptions`.
 */
export type UseDataGridOptions<TData extends RowData> = {
	data: TData[];
	columns: ColumnDef<TData>[];
	/** Raw TanStack `TableOptions` passthrough. Useful for controlled
	 *  state, `meta.updateData`, `manualSorting`, etc. */
	options?: Omit<Partial<TableOptions<TData>>, 'data' | 'columns' | 'getCoreRowModel'>;

	// --- Row virtualization + scrolling -------------------------------------
	enableRowVirtualization?: boolean;
	estimateRowHeight?: number;
	rowOverscan?: number;
	enableDynamicRowHeights?: boolean;
	onVisibleRowRangeChange?: (range: DataGridVisibleRowRange) => void;
	onReachBottom?: () => void;
	reachBottomThreshold?: number;
	reachBottomEnabled?: boolean;
	/** Optional external ref pointed at the scroll container DOM node.
	 *  Useful for compensating `scrollTop` after prepending items. */
	scrollContainerRef?: RefObject<HTMLDivElement | null>;

	// --- Fit-to-width -------------------------------------------------------
	fitToWidth?: boolean;
	fitToWidthMode?: FitToWidthMode;

	// --- TanStack feature toggles surfaced as named props ------------------
	enableColumnPinning?: boolean;
	enableColumnResizing?: boolean;
	enableHiding?: boolean;
	enableColumnDragDrop?: boolean;
	enableSorting?: boolean;
	enableRowSelection?: boolean;
	enableFilters?: boolean;
	enableExpanding?: boolean;
	enableGrouping?: boolean;
	enableEditing?: boolean;
	enableKeyboardNavigation?: boolean;
	defaultNavigationMode?: NavigationMode;
	groupedColumnMode?: GroupedColumnMode;
	injectExpandColumn?: boolean;
	renderRowDetail?: (row: Row<TData>) => ReactNode;
};

/**
 * Aggregated grid state returned by `useDataGrid()`. Shape matches
 * `DataGridContextValue<TData>` so `<DataGrid grid={grid}>` can plug it
 * straight into the context provider with no extra wiring.
 */
export type UseDataGridResult<TData extends RowData = RowData> = DataGridContextValue<TData>;

/**
 * Public entry point for building a grid. Owns the TanStack table
 * instance, cell-interaction state (editing / focus / nav-mode), the
 * scroll + header DOM containers, and the derived memos that feed
 * `DataGridContext`. The returned value is meant to be passed straight
 * into `<DataGrid grid={grid}>` — the renderer is a thin context
 * provider with no logic of its own.
 *
 * Putting everything in the hook (rather than the component) lets the
 * consumer read or derive from `grid.table` / `grid.editingCell` /
 * `grid.focusedCell` / etc. without having to subclass or wrap the
 * component tree.
 */
export const useDataGrid = <TData extends RowData>({
	data,
	columns,
	options,
	enableRowVirtualization = false,
	estimateRowHeight = 40,
	rowOverscan = 8,
	enableDynamicRowHeights = false,
	onVisibleRowRangeChange,
	onReachBottom,
	reachBottomThreshold = 200,
	reachBottomEnabled = true,
	scrollContainerRef,
	fitToWidth = false,
	fitToWidthMode = 'scale',
	enableColumnPinning,
	enableColumnResizing,
	enableHiding,
	enableColumnDragDrop = false,
	enableSorting,
	enableRowSelection,
	enableFilters,
	enableExpanding,
	enableGrouping,
	enableEditing,
	enableKeyboardNavigation,
	defaultNavigationMode = 'cell',
	groupedColumnMode,
	injectExpandColumn,
	renderRowDetail,
}: UseDataGridOptions<TData>): UseDataGridResult<TData> => {
	const mergedOptions = useMemo(
		() =>
			mergeTableOptions(options, {
				enableColumnPinning,
				enableColumnResizing,
				enableHiding,
				enableSorting,
				enableRowSelection,
				enableFilters,
				enableExpanding,
				enableGrouping,
				groupedColumnMode,
			}),
		[
			options,
			enableColumnPinning,
			enableColumnResizing,
			enableHiding,
			enableSorting,
			enableRowSelection,
			enableFilters,
			enableExpanding,
			enableGrouping,
			groupedColumnMode,
		],
	);

	const table = useTanstackTable<TData>({ data, columns, options: mergedOptions, injectExpandColumn });

	const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(null);
	const [headerContainer, setHeaderContainer] = useState<HTMLDivElement | null>(null);

	const cellInteraction = useCellInteractionState(defaultNavigationMode);

	useScrollContainerRefBridge(scrollContainer, scrollContainerRef);

	// Expansion silently flips dynamic measurement on. The virtualizer
	// needs `measureElement` to re-measure rows as they grow / shrink;
	// without it, an expanded detail panel visually overflows past the
	// next row's slot.
	const effectiveEnableDynamicRowHeights = enableDynamicRowHeights || enableExpanding === true;

	const virtualization = useMemo<DataGridVirtualization>(
		() => ({
			enableRowVirtualization,
			estimateRowHeight,
			rowOverscan,
			enableDynamicRowHeights: effectiveEnableDynamicRowHeights,
			onVisibleRowRangeChange,
			onReachBottom,
			reachBottomThreshold,
			reachBottomEnabled,
		}),
		[
			enableRowVirtualization,
			estimateRowHeight,
			rowOverscan,
			effectiveEnableDynamicRowHeights,
			onVisibleRowRangeChange,
			onReachBottom,
			reachBottomThreshold,
			reachBottomEnabled,
		],
	);

	// The slices destructured here are the "rare user action" ones —
	// column visibility/order/pinning, sorting, selection, filters,
	// grouping, expand. Each flows into the context value below so its
	// downstream consumer (header cells, body rows, filter inputs) can
	// bust its memo only when its own slice flips. Resize-frequent
	// slices (`columnSizing`, `columnSizingInfo`) deliberately stay out
	// of the context and travel through CSS variables instead — see
	// `useColumnSizingVars`.
	const {
		columnPinning,
		columnVisibility,
		columnOrder,
		sorting,
		rowSelection,
		columnFilters,
		globalFilter,
		expanded,
		grouping,
		columnSizing,
		columnSizingInfo,
	} = table.getState();

	useFitToWidth(table as Table<unknown>, scrollContainer, fitToWidth, columnVisibility, fitToWidthMode);

	useColumnSizingVars(table as Table<unknown>, scrollContainer, columnSizing, columnSizingInfo, columnPinning);

	return useMemo<UseDataGridResult<TData>>(
		() => ({
			table: table as Table<TData>,
			scrollContainer,
			setScrollContainer,
			headerContainer,
			setHeaderContainer,
			virtualization,
			columnPinning,
			columnVisibility,
			columnOrder,
			fitToWidth,
			enableColumnDragDrop,
			sorting,
			rowSelection,
			columnFilters,
			globalFilter,
			expanded,
			grouping,
			groupedColumnMode: (mergedOptions?.groupedColumnMode ?? 'reorder') as GroupedColumnMode,
			renderRowDetail: (renderRowDetail ?? null) as UseDataGridResult<TData>['renderRowDetail'],
			editingCell: cellInteraction.editingCell,
			setEditingCell: cellInteraction.setEditingCell,
			enableEditing: enableEditing === true,
			focusedCell: cellInteraction.focusedCell as FocusedCell,
			setFocusedCell: cellInteraction.setFocusedCell,
			navMode: cellInteraction.navMode,
			setNavMode: cellInteraction.setNavMode,
			enableKeyboardNavigation: enableKeyboardNavigation === true,
		}),
		[
			table,
			scrollContainer,
			headerContainer,
			virtualization,
			columnPinning,
			columnVisibility,
			columnOrder,
			fitToWidth,
			enableColumnDragDrop,
			sorting,
			rowSelection,
			columnFilters,
			globalFilter,
			expanded,
			grouping,
			mergedOptions?.groupedColumnMode,
			renderRowDetail,
			cellInteraction.editingCell,
			cellInteraction.setEditingCell,
			enableEditing,
			cellInteraction.focusedCell,
			cellInteraction.setFocusedCell,
			cellInteraction.navMode,
			cellInteraction.setNavMode,
			enableKeyboardNavigation,
		],
	);
};
