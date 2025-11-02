'use no memo';

import { memo, type Dispatch, type SetStateAction } from 'react';

import { DataGridBodyRowCell } from '../DataGridBodyRowCell/DataGridBodyRowCell';
import { areBodyRowComparablePropsEqual, type DataGridBodyRowComparableProps } from './areBodyRowPropsEqual';

type Props = DataGridBodyRowComparableProps & {
	setEditingCell?: Dispatch<SetStateAction<{ rowId: string; columnId: string } | null>>;
};

/**
 * Memoized list of cells inside a single body row. Renders
 * `row.getVisibleCells()` through `DataGridBodyRowCell`. The comparator
 * (`areBodyRowComparablePropsEqual`) only busts on changes that affect
 * cell ordering or per-cell state — column widths reach the DOM via
 * CSS variables and never trigger React work here, so resize and
 * horizontal scroll never re-render the cells.
 *
 * `setEditingCell` rides as a plain prop, deliberately kept out of the
 * comparator: it's a stable `useState` setter so referential equality
 * always holds, and skipping it keeps the comparator honest about what
 * actually busts the memo.
 */
const DataGridBodyRowCellsImpl = ({
	row,
	editingColumnId,
	enableEditing,
	setEditingCell,
	focusedColumnId,
	isRowFocused,
}: Props) => (
	<>
		{row.getVisibleCells().map((cell) => (
			<DataGridBodyRowCell
				key={cell.id}
				cell={cell}
				isEditing={enableEditing === true && editingColumnId === cell.column.id}
				enableEditing={enableEditing === true}
				setEditingCell={setEditingCell}
				isFocused={focusedColumnId === cell.column.id}
				isRowFocused={isRowFocused}
			/>
		))}
	</>
);

export const DataGridBodyRowCells = memo(DataGridBodyRowCellsImpl, areBodyRowComparablePropsEqual);
