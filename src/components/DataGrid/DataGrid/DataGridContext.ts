import { createContext, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import type {
	ColumnFiltersState,
	ColumnOrderState,
	ColumnPinningState,
	ExpandedState,
	GroupingState,
	Row,
	RowSelectionState,
	SortingState,
	Table,
	VisibilityState,
} from '@tanstack/react-table';

import type { FocusedCell, NavigationMode } from '../DataGridBody/hooks/useKeyboardNavigation';
import type { DataGridVirtualization, GroupedColumnMode } from './DataGrid.props';

/**
 * The shape exposed through `DataGridContext`. Produced by `useDataGrid()`
 * and consumed by every slot component below `<DataGrid>` via
 * `useDataGridContext()`.
 *
 * The field set is intentionally flat (rather than nested by concern) so
 * downstream `memo` comparators can shallow-compare individual slices
 * without paying for object identity churn. Most fields are committed
 * snapshots of TanStack state — they update only on user actions, never
 * on per-pixel scroll / resize ticks. Resize-frequent slices
 * (`columnSizing` / `columnSizingInfo`) deliberately stay out of the
 * context and propagate via CSS variables instead.
 */
export type DataGridContextValue<T = unknown> = {
	/** The TanStack `Table` instance produced by `useReactTable`. */
	table: Table<T>;

	/** The scroll container element registered by `<DataGridScrollArea/>`,
	 *  or `null` before the first paint. CSS variables for column widths /
	 *  sticky offsets are written directly onto this element. */
	scrollContainer: HTMLDivElement | null;
	/** Setter passed to `<DataGridScrollArea/>` as a ref callback. */
	setScrollContainer: Dispatch<SetStateAction<HTMLDivElement | null>>;

	/** The header container element registered by `<DataGridHeader/>`, or
	 *  `null` before the first paint. Its height drives `scroll-padding-top`
	 *  on the scroll container so arrow-key navigation parks the focused
	 *  cell below the sticky header. */
	headerContainer: HTMLDivElement | null;
	/** Setter passed to `<DataGridHeader/>` as a ref callback. */
	setHeaderContainer: Dispatch<SetStateAction<HTMLDivElement | null>>;

	/** Row virtualization + reach-bottom configuration. Read by
	 *  `DataGridBody` to drive `useVirtualRows` and
	 *  `useReachBottomNotifier`. */
	virtualization: DataGridVirtualization;

	/**
	 * Committed column-pinning state. Threaded through the context so a
	 * pin / unpin click triggers a one-shot re-render of the header row
	 * chain (the pin buttons need to flip). The sticky offset / z-index /
	 * background of each pinned cell flow through CSS variables on the
	 * scroll container instead, so body cells stay inert.
	 */
	columnPinning: ColumnPinningState;
	/**
	 * Committed column-visibility state. Threaded for the same reason as
	 * `columnPinning`: toggling visibility re-filters
	 * `row.getVisibleCells()`, so the body rows need to re-render to drop
	 * or re-insert cells. The row-level `memo` keys on this identity.
	 */
	columnVisibility: VisibilityState;
	/** Whether fit-to-width mode is active. Header cells read it to swap
	 *  the resize handler to the neighbour-redistribution variant and to
	 *  hide the resize handle on the last leaf column. */
	fitToWidth: boolean;
	/**
	 * Committed column-order state. Threaded so a drop-commit reorders
	 * `row.getVisibleCells()` and the body rows re-render with cells in
	 * their new DOM positions. The row-level `memo` keys on this identity.
	 */
	columnOrder: ColumnOrderState;
	/** Whether column drag-and-drop is enabled. Header rows read it to
	 *  decide whether to mount `SortableContext` and the sortable variant
	 *  of the header cell. */
	enableColumnDragDrop: boolean;
	/**
	 * Committed sorting state. Threaded so the header row recomputes each
	 * cell's `sorted` prop on every sort change; the memoized header cell
	 * busts only when its own column's direction flips. Body cells don't
	 * read this — sorting just reorders `row.getRowModel().rows`.
	 */
	sorting: SortingState;
	/**
	 * Committed row-selection state, shaped as `{ [rowId]: true }`.
	 * Threaded so `DataGridBody` can derive a per-row `selected` boolean
	 * and pass it down — only rows whose selection flips bust their memo.
	 * Also drives the count rendered by `<DataGridRowSelectionInfo />`.
	 */
	rowSelection: RowSelectionState;
	/**
	 * Committed per-column filter values. Threaded so `DataGridHeaderRow`
	 * can give each cell a `filtered` snapshot — the memoized header cell
	 * busts only when its own column's filter flips on or off.
	 */
	columnFilters: ColumnFiltersState;
	/**
	 * Committed global (cross-column) filter value. Threaded so
	 * `<DataGridGlobalFilter/>` re-renders its input when something else
	 * (e.g. a "clear all filters" button) writes to the table.
	 */
	globalFilter: unknown;
	/**
	 * Committed expanded-rows state. `DataGridBody` derives a per-row
	 * `expanded` boolean from it and passes it down so only the row whose
	 * expansion flipped busts its memo.
	 */
	expanded: ExpandedState;
	/**
	 * Renderer for the detail content shown under each expanded row, or
	 * `null` when the consumer didn't provide one. Without a renderer the
	 * expand state still toggles, but the body row stays at its normal
	 * height — no detail panel renders below the cells.
	 */
	renderRowDetail: ((row: Row<T>) => ReactNode) | null;
	/**
	 * Committed row-grouping state — the ordered list of column ids the
	 * table is currently grouped by. Threaded so the header re-renders
	 * when a column joins or leaves the grouping (its toggle icon needs
	 * to flip state).
	 */
	grouping: GroupingState;
	/**
	 * Placement strategy for a column that has joined `grouping`. Mirrored
	 * here so `DataGridBody` can bust the body-row memos when the consumer
	 * toggles between `'reorder'` / `'remove'` / `false` — the third mode
	 * moves the group label to the leftmost user cell and needs the body
	 * to re-render to reposition it.
	 */
	groupedColumnMode: GroupedColumnMode;
	/**
	 * Identity of the cell currently in edit mode (or `null` when no cell
	 * is being edited). At most one cell edits at a time. `DataGridBody`
	 * derives a per-row `editingColumnId` from this so only the row
	 * hosting the edited cell busts its memo.
	 */
	editingCell: { rowId: string; columnId: string } | null;
	/** Setter for `editingCell` — a stable `useState` setter. Body cells
	 *  call it imperatively to enter / leave edit mode without
	 *  subscribing to the context. */
	setEditingCell: Dispatch<SetStateAction<{ rowId: string; columnId: string } | null>>;
	/** Whether cell editing is enabled at the table level. Threaded
	 *  through to body rows so cells know when click-to-edit should
	 *  respond. */
	enableEditing: boolean;
	/**
	 * Identity of the cell currently holding keyboard focus (or `null`
	 * when nothing is focused). `DataGridBody` derives a per-row
	 * `focusedColumnId` (cell-mode focus ring) and `isRowFocused`
	 * (row-mode background highlight) from this so only the focused row
	 * busts its memo on every navigation tick.
	 */
	focusedCell: FocusedCell;
	/** Setter for `focusedCell` — a stable `useState` setter. Threaded
	 *  into `useKeyboardNavigation` so the keydown and click listeners
	 *  can update focus without subscribing every cell to the context. */
	setFocusedCell: Dispatch<SetStateAction<FocusedCell>>;
	/**
	 * Granularity of keyboard navigation. `'cell'` shows a ring on the
	 * focused cell and arrows move ±1 cell; `'row'` highlights the whole
	 * row and arrows move ±1 row. Threaded so `DataGridBody` can decide,
	 * per row, whether to forward `focusedColumnId` (cell mode) or
	 * `isRowFocused` (row mode).
	 */
	navMode: NavigationMode;
	/** Setter for `navMode` — a stable `useState` setter.
	 *  `useKeyboardNavigation` flips it on Escape (cell → row) and on
	 *  ArrowRight (row → cell); clicks force `'cell'` too. */
	setNavMode: Dispatch<SetStateAction<NavigationMode>>;
	/** Whether keyboard navigation is enabled at the table level.
	 *  Threaded through so `DataGridScrollArea` can toggle its `tabIndex`
	 *  and `useKeyboardNavigation` can skip attaching listeners
	 *  entirely. */
	enableKeyboardNavigation: boolean;
};

/** Default value is `null` so consumers that forget to mount `<DataGrid>`
 *  fail loudly through `useDataGridContext()` instead of silently reading
 *  a stale default. */
export const DataGridContext = createContext<DataGridContextValue | null>(null);
