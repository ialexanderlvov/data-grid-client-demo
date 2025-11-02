import type { ColumnOrderState, ColumnPinningState, GroupingState, Row, VisibilityState } from '@tanstack/react-table';

import type { GroupedColumnMode } from '../DataGrid/DataGrid.props';

import type { DataGridBodyRowProps } from './DataGridBodyRow.props';

/**
 * Subset of body-row props that influences the rendered cell list. The
 * outer row's HTML attrs (`className` / `ref` / `data-index`) are
 * intentionally excluded — they ride on the wrapper element and don't
 * change what `row.getVisibleCells()` emits, so the inner cell-list
 * comparator can ignore them.
 */
export type DataGridBodyRowComparableProps = {
	row: Row<unknown>;
	columnPinning?: ColumnPinningState;
	columnVisibility?: VisibilityState;
	columnOrder?: ColumnOrderState;
	selected?: boolean;
	expanded?: boolean;
	grouping?: GroupingState;
	groupedColumnMode?: GroupedColumnMode;
	editingColumnId?: string;
	enableEditing?: boolean;
	focusedColumnId?: string;
	isRowFocused?: boolean;
};

/**
 * Memo comparator for the inner cell list. Compares `row.original` (not
 * `row`) because TanStack rebuilds the `Row` instance whenever the
 * `data` array reference changes, even when the underlying row data is
 * untouched — comparing the wrapper would bust the memo on every
 * `data` re-fetch.
 *
 * The cross-row state slices (`columnPinning` / `columnVisibility` /
 * `columnOrder` / `grouping` / `groupedColumnMode`) bust the memo when
 * they affect `row.getVisibleCells()` ordering or per-cell rendering.
 * The per-row slices (`selected` / `expanded` / `editingColumnId` /
 * `focusedColumnId` / `isRowFocused`) bust only when this row's slice
 * flips — other rows pass through unchanged comparisons and skip
 * re-render.
 *
 * Two slices are deliberately not in the comparator: column widths
 * (they reach cells via CSS variables, so neither resize nor scroll
 * needs to bust the memo) and `setEditingCell` (a stable `useState`
 * setter that always satisfies referential equality).
 */
export const areBodyRowComparablePropsEqual = (
	prev: DataGridBodyRowComparableProps,
	next: DataGridBodyRowComparableProps,
) =>
	prev.row.original === next.row.original &&
	prev.columnPinning === next.columnPinning &&
	prev.columnVisibility === next.columnVisibility &&
	prev.columnOrder === next.columnOrder &&
	prev.selected === next.selected &&
	prev.expanded === next.expanded &&
	prev.grouping === next.grouping &&
	prev.groupedColumnMode === next.groupedColumnMode &&
	prev.editingColumnId === next.editingColumnId &&
	prev.enableEditing === next.enableEditing &&
	prev.focusedColumnId === next.focusedColumnId &&
	prev.isRowFocused === next.isRowFocused;

/**
 * Memo comparator for the outer `<DataGridBodyRow>`. Layers the
 * additional HTML attrs the virtualizer's positioning wrapper writes
 * onto the row (`className`, `ref`, `data-index`) on top of the cell-list
 * comparator.
 */
export const areBodyRowPropsEqual = (prev: DataGridBodyRowProps, next: DataGridBodyRowProps) =>
	areBodyRowComparablePropsEqual(prev, next) &&
	prev.className === next.className &&
	prev.ref === next.ref &&
	prev['data-index'] === next['data-index'];
