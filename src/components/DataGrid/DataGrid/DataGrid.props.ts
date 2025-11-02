import type { ReactNode } from 'react';
import type { RowData } from '@tanstack/react-table';

import type { DataGridContextValue } from './DataGridContext';

/**
 * Placement strategy for a column that has just joined `state.grouping`.
 * Acts as the single source of truth for the union — `DataGridContext`,
 * the body-row props, and the settings layer all consume this type instead
 * of repeating the literal.
 *
 * - `'reorder'` (TanStack default) — the grouped column is hoisted to the
 *   front of the table so the hierarchy reads left to right.
 * - `'remove'` — the grouped column disappears from the visible layout;
 *   its value is shown only inside each parent row's grouped cell.
 * - `false` — the grouped column stays in its original slot; leaf rows
 *   render placeholders for it, while the parent row's group label is
 *   relocated to the leftmost user cell (see `DataGridBodyRowCell`).
 */
export type GroupedColumnMode = 'reorder' | 'remove' | false;

/**
 * Inclusive `[startIndex, endIndex]` window of row indices currently mounted
 * by the virtualizer. Indices are positions in `table.getRowModel().rows`.
 */
export type DataGridVisibleRowRange = {
	startIndex: number;
	endIndex: number;
};

/**
 * Bundle of all virtualization + bottom-reach knobs. Stored on
 * `DataGridContextValue.virtualization` so `DataGridBody` can read them in
 * one pass; consumers configure them through `useDataGrid()`'s top-level
 * options.
 */
export type DataGridVirtualization = {
	/** Mount only the rows in (and near) the viewport via
	 *  `@tanstack/react-virtual`. @default false */
	enableRowVirtualization: boolean;
	/** Estimated row height in px, fed to the virtualizer so it can reserve
	 *  scroll space before any row is actually mounted. @default 40 */
	estimateRowHeight: number;
	/** Number of extra rows mounted above and below the viewport while row
	 *  virtualization is on. Higher values hide scroll-edge pop-in at the
	 *  cost of more DOM nodes. @default 8 */
	rowOverscan: number;
	/**
	 * Re-measure each row's actual height (instead of forcing
	 *  `estimateRowHeight`). With this off, total scroll size stays constant
	 *  — useful because a fluctuating total causes the proxy scrollbar to
	 *  jitter while the user is dragging it and new rows enter the viewport.
	 * @default false
	 */
	enableDynamicRowHeights: boolean;
	/** Fired whenever the virtualizer's mounted row range changes. Only
	 *  meaningful while `enableRowVirtualization` is on. */
	onVisibleRowRangeChange?: (range: DataGridVisibleRowRange) => void;
	/** Fired once when the scroll position crosses the bottom-threshold
	 *  zone. Re-fires after the user leaves and re-enters the zone. */
	onReachBottom?: () => void;
	/** Distance in px from the bottom edge that triggers `onReachBottom`.
	 *  @default 200 */
	reachBottomThreshold: number;
	/** Gate for `onReachBottom`. Set to `false` while a fetch is in flight
	 *  or when there are no more pages to load. @default true */
	reachBottomEnabled: boolean;
};

/**
 * Props for the public `<DataGrid>` renderer. The component itself is a
 * thin context provider: all state, memos, and side effects live inside
 * the `useDataGrid()` hook, which is called by the consumer. The hook's
 * return value is forwarded here through `grid`, and the renderer plugs
 * it into `DataGridContext`, optionally wrapping `children` in the column
 * drag-and-drop provider when that feature is enabled.
 *
 * See `UseDataGridOptions` for the full set of configuration knobs the
 * hook accepts.
 */
export type DataGridProps<TData extends RowData = RowData> = {
	grid: DataGridContextValue<TData>;
	children: ReactNode;
};
