'use no memo';

import { type Cell, type Row, flexRender } from '@tanstack/react-table';

import { EditableCellInput } from '../DataGridEditing/EditableCellInput';
import { RowExpandToggle } from '../DataGridExpanding/RowExpandToggle';
import type { GroupLabelLayout } from './groupLabelLayout';

// Side-effect import: brings the `editingMeta` module augmentation of
// TanStack's `ColumnMeta` into scope so `meta?.editVariant` and
// `meta?.editOptions` lookups below resolve to their real types.
import '../DataGridEditing/editingMeta';

type Props = {
	cell: Cell<unknown, unknown>;
	isEditing: boolean;
	groupLabelLayout: GroupLabelLayout;
	onSave: (value: unknown) => void;
	onCancel: () => void;
};

const renderGroupLabel = (row: Row<unknown>, groupedCell: Cell<unknown, unknown>) => (
	<div className='flex min-w-0 flex-1 items-center gap-1.5'>
		<RowExpandToggle row={row} />
		<span className='min-w-0 truncate font-medium'>
			{flexRender(groupedCell.column.columnDef.cell, groupedCell.getContext())}
		</span>
		<span className='shrink-0 text-xs text-gray-500'>({row.subRows.length})</span>
	</div>
);

const EmptyCellSlot = () => <div aria-hidden className='min-w-0 flex-1' />;

/**
 * Pick the per-cell render based on the cell's grouping / aggregation /
 * editing / placeholder state. Branches, in priority order:
 *
 * 1. **Stay-in-place — leftmost user cell**: the parent row's group
 *    label (toggle + value + child count from the original grouped
 *    cell) is rendered here.
 * 2. **Stay-in-place — original grouped cell**: emptied so the value
 *    doesn't render twice across the row.
 * 3. **Placeholder cell**: a duplicate value in a leaf row — render
 *    nothing (TanStack convention for clean grouped tables).
 * 4. **Grouped cell on a parent row**: expand toggle + grouped value +
 *    child count.
 * 5. **Aggregated cell on a parent row**: `aggregatedCell` from the
 *    column def when provided; falls back to the regular `cell`
 *    renderer with the aggregated value.
 * 6. **Editing**: click-to-edit input. Commits via `onSave`, cancels
 *    via `onCancel`. See `EditableCellInput` for the per-variant
 *    keyboard behaviour.
 * 7. **Normal**: the standard `cell` renderer through `flexRender`.
 */
export const BodyRowCellContent = ({ cell, isEditing, groupLabelLayout, onSave, onCancel }: Props) => {
	const isGrouped = cell.getIsGrouped();
	const isAggregated = cell.getIsAggregated();
	const isPlaceholder = cell.getIsPlaceholder();
	const editVariant = cell.column.columnDef.meta?.editVariant;

	// 1. Stay-in-place: parent row's group label moves to leftmost user cell.
	if (
		groupLabelLayout.enabled &&
		groupLabelLayout.isFirstUserCell &&
		groupLabelLayout.groupedCellInRow &&
		!groupLabelLayout.groupedCellIsLeftmost
	) {
		return renderGroupLabel(cell.row as Row<unknown>, groupLabelLayout.groupedCellInRow);
	}
	// 2. Stay-in-place: original grouped cell becomes empty (unless it IS
	//    the leftmost user cell — then it stays put via case 4 below).
	if (groupLabelLayout.enabled && isGrouped && !groupLabelLayout.groupedCellIsLeftmost) {
		return <EmptyCellSlot />;
	}
	// 3. Placeholder — duplicate value in a leaf row, render nothing.
	if (isPlaceholder) {
		return <EmptyCellSlot />;
	}
	// 4. Virtual parent row's grouped cell.
	if (isGrouped) {
		return (
			<div className='flex min-w-0 flex-1 items-center gap-1.5'>
				<RowExpandToggle row={cell.row} />
				<span className='min-w-0 truncate font-medium'>
					{flexRender(cell.column.columnDef.cell, cell.getContext())}
				</span>
				<span className='shrink-0 text-xs text-gray-500'>({cell.row.subRows.length})</span>
			</div>
		);
	}
	// 5. Parent row + non-grouped column — render `aggregatedCell` when the
	//    column def provides one; otherwise the regular `cell` renderer with
	//    the aggregated value.
	if (isAggregated) {
		return (
			<div className='min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-medium text-gray-700'>
				{flexRender(cell.column.columnDef.aggregatedCell ?? cell.column.columnDef.cell, cell.getContext())}
			</div>
		);
	}
	// 6. Click-to-edit input. `EditableCellInput` autofocuses, commits on
	//    Enter / blur (text+number) or change (select), cancels on Escape.
	if (isEditing && editVariant !== undefined) {
		return (
			<div className='min-w-0 flex-1'>
				<EditableCellInput
					variant={editVariant}
					initialValue={cell.getValue()}
					options={cell.column.columnDef.meta?.editOptions}
					onSave={onSave}
					onCancel={onCancel}
				/>
			</div>
		);
	}
	// 7. Normal cell renderer.
	return (
		<div className='min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap'>
			{flexRender(cell.column.columnDef.cell, cell.getContext())}
		</div>
	);
};
