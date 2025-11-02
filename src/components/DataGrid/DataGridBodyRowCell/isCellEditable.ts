import type { Dispatch, SetStateAction } from 'react';
import type { Cell } from '@tanstack/react-table';

// Side-effect import: brings the `editingMeta` module augmentation of
// TanStack's `ColumnMeta` into scope so `meta?.editVariant` below
// resolves to its real type instead of widening to `any`.
import '../DataGridEditing/editingMeta';

type Params = {
	cell: Cell<unknown, unknown>;
	enableEditing: boolean;
	setEditingCell: Dispatch<SetStateAction<{ rowId: string; columnId: string } | null>> | undefined;
};

/**
 * Predicate that gates the click-to-edit affordance for a cell.
 * Editing is only allowed for "normal" leaf cells whose column
 * declares an `editVariant` in its meta — grouped, aggregated, and
 * placeholder cells stay read-only because the value they display is
 * derived (sum, group key, duplicate-hidden) and editing it would
 * confuse what the change applies to.
 *
 * `setEditingCell` is also required: it's optional on the cell props,
 * and without a way to flip the cell into edit mode the affordance
 * shouldn't appear.
 */
export const isCellEditable = ({ cell, enableEditing, setEditingCell }: Params): boolean => {
	if (!enableEditing) return false;
	if (setEditingCell === undefined) return false;
	if (cell.column.columnDef.meta?.editVariant === undefined) return false;
	if (cell.getIsGrouped()) return false;
	if (cell.getIsAggregated()) return false;
	if (cell.getIsPlaceholder()) return false;
	if (cell.row.getIsGrouped()) return false;
	return true;
};
