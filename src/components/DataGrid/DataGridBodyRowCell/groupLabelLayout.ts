import type { Cell, Row } from '@tanstack/react-table';

import { EXPAND_COLUMN_ID } from '../DataGridExpanding/expandColumn';
import { SELECT_COLUMN_ID } from '../DataGridRowSelection/selectColumn';

const SYSTEM_COLUMN_IDS: ReadonlySet<string> = new Set([EXPAND_COLUMN_ID, SELECT_COLUMN_ID]);

/** Leftmost visible cell of a row that isn't an auto-injected system
 *  column (expand toggle / select checkbox). */
const findFirstUserCell = (row: Row<unknown>): Cell<unknown, unknown> | undefined =>
	row.getVisibleCells().find((c) => !SYSTEM_COLUMN_IDS.has(c.column.id));

/** The cell whose column currently sits in `state.grouping` —
 *  TanStack flags it via `getIsGrouped()` on parent rows. */
const findGroupedCell = (row: Row<unknown>): Cell<unknown, unknown> | undefined =>
	row.getVisibleCells().find((c) => c.getIsGrouped());

/**
 * Per-cell flags that drive the "stay in place" group-label shift.
 *
 * Context: when `groupedColumnMode === false`, TanStack leaves the
 * grouped column in its original visual position. The parent row's
 * group label (toggle + value + child count) is then moved out of the
 * grouped cell and into the leftmost user cell — that way the
 * hierarchy still reads left to right even though the grouped column
 * didn't move.
 *
 * `enabled` collapses the two preconditions
 * (`groupedColumnMode === false` AND `row.getIsGrouped()`) into a
 * single flag so callers don't have to repeat them on every branch.
 */
export type GroupLabelLayout = {
	/** Whether the stay-in-place shift applies to this cell's row.
	 *  `false` on leaf rows and whenever
	 *  `groupedColumnMode !== false`. */
	enabled: boolean;
	/** Whether THIS cell is the leftmost user cell of the row — the
	 *  cell that should host the moved group label. */
	isFirstUserCell: boolean;
	/** The original grouped cell in the row (the one whose column
	 *  sits in `state.grouping`), or `undefined` when the row has
	 *  none. */
	groupedCellInRow: Cell<unknown, unknown> | undefined;
	/** Whether the original grouped cell IS the leftmost user cell.
	 *  In that case no shift is needed and the cell stays put. */
	groupedCellIsLeftmost: boolean;
};

/** Compute the `GroupLabelLayout` flags for a given cell. Returns an
 *  all-`false` short-circuit when the shift doesn't apply. */
export const computeGroupLabelLayout = (cell: Cell<unknown, unknown>): GroupLabelLayout => {
	const stayInPlace = cell.getContext().table.options.groupedColumnMode === false;
	const rowIsGrouped = cell.row.getIsGrouped();
	const enabled = stayInPlace && rowIsGrouped;
	if (!enabled) {
		return { enabled: false, isFirstUserCell: false, groupedCellInRow: undefined, groupedCellIsLeftmost: false };
	}
	const row = cell.row as Row<unknown>;
	const firstUserCell = findFirstUserCell(row);
	const groupedCellInRow = findGroupedCell(row);
	return {
		enabled: true,
		isFirstUserCell: firstUserCell?.id === cell.id,
		groupedCellInRow,
		groupedCellIsLeftmost: groupedCellInRow?.id === firstUserCell?.id,
	};
};
