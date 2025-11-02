'use no memo';

import { cn } from '../../../utils/cn';
import { buildBodyRowCellStyle } from './buildBodyRowCellStyle';
import { BodyRowCellContent } from './BodyRowCellContent';
import { isCellEditable } from './isCellEditable';
import { computeGroupLabelLayout } from './groupLabelLayout';

import type { DataGridBodyRowCellProps } from './DataGridBodyRowCell.props';

/** Top + bottom inset shadow that forms the row-focus stripe. Drawn
 *  per cell so the stripe survives across pinned cells (which carry
 *  their own opaque background and would mask anything painted by the
 *  row container). Colour is Tailwind `blue-400`. */
const ROW_FOCUS_STRIPE_CLASS = 'shadow-[inset_0_2px_0_0_#60a5fa,inset_0_-2px_0_0_#60a5fa]';

/**
 * A single body-row cell. The actual content rendering lives in
 * `BodyRowCellContent` (it branches on grouped / aggregated /
 * placeholder / editing state). This component is the wrapper around
 * that content — it assembles the inline style (sticky pinning, drag
 * follow-along via CSS variables) and the className list (focus ring,
 * row-focus stripe, edit affordance).
 *
 * `data-row-id` / `data-column-id` are emitted unconditionally so
 * `useKeyboardNavigation`'s delegated click handler can map a click
 * back to its target cell with no per-cell subscription. The constant
 * strings cost effectively nothing in the rendered HTML.
 */
export const DataGridBodyRowCell = ({
	cell,
	isEditing = false,
	enableEditing = false,
	setEditingCell,
	isFocused = false,
	isRowFocused = false,
	className,
	style,
	...props
}: DataGridBodyRowCellProps) => {
	const columnId = cell.column.id;
	const pinned = cell.column.getIsPinned();

	const canEdit = isCellEditable({ cell, enableEditing, setEditingCell });
	const handleStartEdit =
		canEdit && setEditingCell ? () => setEditingCell({ rowId: cell.row.id, columnId: cell.column.id }) : undefined;
	const handleCancelEdit = () => setEditingCell?.(null);
	const handleSaveEdit = (value: unknown) => {
		cell.getContext().table.options.meta?.updateData?.(cell.row.id, cell.column.id, value);
		setEditingCell?.(null);
	};

	const groupLabelLayout = computeGroupLabelLayout(cell);

	return (
		<div
			data-slot='data-grid-body-row-cell'
			role='cell'
			data-pinned={pinned || undefined}
			data-focused={isFocused || undefined}
			data-row-id={cell.row.id}
			data-column-id={cell.column.id}
			style={buildBodyRowCellStyle({ columnId, pinned, isRowFocused, externalStyle: style })}
			onClick={canEdit && !isEditing ? handleStartEdit : undefined}
			className={cn(
				'flex shrink-0 items-center border-r border-gray-200 text-gray-900 last:border-r-0',
				isEditing ? 'p-1' : 'px-3 py-2',
				canEdit && !isEditing && 'cursor-text',
				// Cell-mode focus ring. `ring-inset` keeps the ring inside
				// the cell border so layout doesn't shift; it visually wins
				// over the `data-pinned` background since pinned cells stay
				// sticky while focused.
				isFocused && 'ring-2 ring-blue-500 ring-inset',
				// Row-mode focus stripe — see `ROW_FOCUS_STRIPE_CLASS` above
				// for the per-cell rationale.
				isRowFocused && ROW_FOCUS_STRIPE_CLASS,
				className,
			)}
			{...props}
		>
			<BodyRowCellContent
				cell={cell}
				isEditing={isEditing}
				groupLabelLayout={groupLabelLayout}
				onSave={handleSaveEdit}
				onCancel={handleCancelEdit}
			/>
		</div>
	);
};
