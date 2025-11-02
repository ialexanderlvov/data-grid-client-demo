import type { Dispatch, HTMLAttributes, Ref, SetStateAction } from 'react';
import type { ColumnOrderState, ColumnPinningState, GroupingState, Row, VisibilityState } from '@tanstack/react-table';

import type { GroupedColumnMode } from '../DataGrid/DataGrid.props';

/**
 * Props for the memoized `<DataGridBodyRow>`. Most entries are not
 * actually consumed by the row's own JSX — they exist to feed the
 * memo comparator so the row re-renders on the right state changes.
 * Per-row slices (`selected` / `expanded` / `editingColumnId` /
 * `focusedColumnId` / `isRowFocused`) carry the "did this row's
 * specific state flip?" signal, while cross-row slices (`columnPinning`
 * / `columnVisibility` / `columnOrder` / `grouping` /
 * `groupedColumnMode`) bust the memo when something about `row.getVisibleCells()`
 * needs to re-evaluate.
 */
export type DataGridBodyRowProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	row: Row<unknown>;
	ref?: Ref<HTMLDivElement>;
	/** Forwarded from the virtualizer for debugging / e2e selection — not
	 *  consumed inside the row, but participates in the memo comparator
	 *  via `areBodyRowPropsEqual`. */
	'data-index'?: number;
	/**
	 * Current `columnPinning` snapshot. Threaded through so the memoized
	 * row re-renders when columns get pinned / unpinned — TanStack
	 * reorders `row.getVisibleCells()` on pinning, and without busting
	 * the row memo the body's DOM cell order would drift away from the
	 * header's.
	 */
	columnPinning?: ColumnPinningState;
	/**
	 * Current `columnVisibility` snapshot. Same role as `columnPinning`:
	 * toggling visibility filters `row.getVisibleCells()`, so the
	 * memoized cell list needs to bust to add or drop DOM nodes.
	 */
	columnVisibility?: VisibilityState;
	/**
	 * Current `columnOrder` snapshot. A drop-commit from column DnD
	 * calls `setColumnOrder`, the memoized cell list re-renders, and
	 * `row.getVisibleCells()` re-emits cells in their new positions.
	 */
	columnOrder?: ColumnOrderState;
	/**
	 * Whether THIS row is currently selected. Threaded as a per-row
	 * boolean (rather than the whole `rowSelection` map) so the
	 * memoized row + cells bust only when this specific row's selection
	 * flips — toggling one row never re-renders the others.
	 */
	selected?: boolean;
	/**
	 * Whether THIS row is currently expanded. Per-row pattern, same
	 * reasoning as `selected` — only the row that actually toggled
	 * re-renders.
	 */
	expanded?: boolean;
	/**
	 * Current `grouping` snapshot. Threaded through so the memoized
	 * cell list busts when grouping changes — leaf-row cells silently
	 * flip to `getIsPlaceholder() = true` for the grouped column
	 * without their own data changing, so `row.original` identity
	 * alone isn't enough.
	 */
	grouping?: GroupingState;
	/**
	 * Mirror of the consumer's `groupedColumnMode`. Threaded so the row
	 * memos bust when the consumer toggles between modes — the `false`
	 * (stay-in-place) mode in particular moves the group label to the
	 * leftmost user cell and demands a re-render.
	 */
	groupedColumnMode?: GroupedColumnMode;
	/**
	 * The id of the column currently in edit mode WITHIN this row;
	 * `undefined` when no cell in this row is being edited. Lets the
	 * memoized row bust only when its own editing cell flips on or off
	 * — other rows pass through their unchanged comparison.
	 */
	editingColumnId?: string;
	/** Mirror of `enableEditing` from the table options. Threaded down
	 *  so cells know whether to respond to click-to-edit. */
	enableEditing?: boolean;
	/**
	 * Stable `useState` setter for `editingCell`, threaded down to
	 * cells. Cells receive it as a prop (rather than reading from
	 * `useDataGridContext`) because the context value changes on every
	 * sort / filter / selection / expand tick, which would re-render
	 * every body cell and defeat the per-row memoization.
	 */
	setEditingCell?: Dispatch<SetStateAction<{ rowId: string; columnId: string } | null>>;
	/**
	 * Column id of the cell currently holding keyboard focus WITHIN
	 * this row, or `undefined` when no cell in this row is focused (or
	 * `navMode === 'row'`). Same per-row pattern as `editingColumnId`:
	 * only the focused row busts its memo on a navigation tick.
	 */
	focusedColumnId?: string;
	/**
	 * Whether the whole row is the keyboard focus target (row mode).
	 * Mutually exclusive with `focusedColumnId` (cell mode). When
	 * `true` the row gets a background highlight + edge stripe; cells
	 * inside stay un-ringed.
	 */
	isRowFocused?: boolean;
};
