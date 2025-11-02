import type { Dispatch, SetStateAction } from 'react';
import type {
	ColumnOrderState,
	ColumnPinningState,
	ExpandedState,
	GroupingState,
	Row,
	RowSelectionState,
	VisibilityState,
} from '@tanstack/react-table';

import type { GroupedColumnMode } from '../DataGrid/DataGrid.props';
import type { EditingCell, FocusedCell, NavigationMode } from './hooks/keyboardNavigation/types';

import type { DataGridBodyRowProps } from '../DataGridBodyRow/DataGridBodyRow.props';

/**
 * Snapshot of the cross-row state slices that a single body row needs
 * to render correctly. Bundling them lets the two row-list variants
 * (virtualized + flat) accept one prop instead of a dozen, and keeps
 * the per-row prop derivation in a single place — the variants stay
 * mechanical mappers over `rows`.
 */
export type PerRowStateSnapshot = {
	columnPinning: ColumnPinningState;
	columnVisibility: VisibilityState;
	columnOrder: ColumnOrderState;
	rowSelection: RowSelectionState;
	expanded: ExpandedState;
	grouping: GroupingState;
	groupedColumnMode: GroupedColumnMode;
	editingCell: EditingCell;
	setEditingCell: Dispatch<SetStateAction<EditingCell>>;
	enableEditing: boolean;
	focusedCell: FocusedCell;
	navMode: NavigationMode;
};

/**
 * Translate the global `PerRowStateSnapshot` into the per-row prop set
 * passed to `<DataGridBodyRow>`. The memoized row uses these per-row
 * booleans / ids to decide whether to re-render — see
 * `areBodyRowComparablePropsEqual` for the matching comparator.
 */
export const deriveBodyRowProps = (row: Row<unknown>, state: PerRowStateSnapshot): DataGridBodyRowProps => {
	const isExpanded = state.expanded === true || (typeof state.expanded === 'object' && state.expanded[row.id] === true);
	const focusedRowId = state.focusedCell?.rowId;
	const isFocusedRow = focusedRowId === row.id;
	return {
		row,
		columnPinning: state.columnPinning,
		columnVisibility: state.columnVisibility,
		columnOrder: state.columnOrder,
		selected: state.rowSelection[row.id] === true,
		expanded: isExpanded,
		grouping: state.grouping,
		groupedColumnMode: state.groupedColumnMode,
		editingColumnId: state.editingCell?.rowId === row.id ? state.editingCell.columnId : undefined,
		enableEditing: state.enableEditing,
		setEditingCell: state.setEditingCell,
		focusedColumnId: isFocusedRow && state.navMode === 'cell' ? state.focusedCell?.columnId : undefined,
		isRowFocused: isFocusedRow && state.navMode === 'row',
	};
};
