import type { Dispatch, HTMLAttributes, SetStateAction } from 'react';
import type { Cell } from '@tanstack/react-table';

/** Props for a single body-row cell. Most fields are gated to at most
 *  one cell per render by the parent `<DataGridBodyRow>` plumbing, so
 *  the cell can take a shallow shape and ignore the wider table state. */
export type DataGridBodyRowCellProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	cell: Cell<unknown, unknown>;
	/** Whether this specific cell is currently being edited. The parent
	 *  `<DataGridBodyRowCells>` memo already narrows editing to at most
	 *  one cell per render. */
	isEditing?: boolean;
	/** Whether cell editing is enabled at the table level. Gates the
	 *  click-to-edit affordance and the edit-mode styling. Stable
	 *  across most renders. */
	enableEditing?: boolean;
	/** Stable `useState` setter for `editingCell`. Passed as a prop
	 *  (rather than read from `useDataGridContext`) so cells don't
	 *  subscribe to the context — otherwise typing in the global filter
	 *  or selecting one row would re-render every body cell. */
	setEditingCell?: Dispatch<SetStateAction<{ rowId: string; columnId: string } | null>>;
	/** Whether this cell currently holds keyboard focus (cell mode
	 *  only). Drives the focus-ring class. Per-row plumbing already
	 *  narrows this to at most one cell per render — see
	 *  `focusedColumnId` on `DataGridBodyRow`. */
	isFocused?: boolean;
	/** Whether this cell's row is the row-mode focus target. Each cell
	 *  paints its own top + bottom edge stripe so the highlight bridges
	 *  pinned cells too — a `ring-inset` on the row container alone
	 *  would be covered by pinned cells' opaque background and leave
	 *  the row visually broken at pinning boundaries. */
	isRowFocused?: boolean;
};
