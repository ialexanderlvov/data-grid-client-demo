'use no memo';

import { memo } from 'react';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { areBodyRowPropsEqual } from './areBodyRowPropsEqual';
import { DataGridBodyRowCells } from './DataGridBodyRowCells';

import type { DataGridBodyRowProps } from './DataGridBodyRow.props';

const DataGridBodyRowImpl = ({
	row,
	columnPinning,
	columnVisibility,
	columnOrder,
	selected,
	expanded,
	grouping,
	groupedColumnMode,
	editingColumnId,
	enableEditing,
	setEditingCell,
	focusedColumnId,
	isRowFocused,
	className,
	ref,
	...props
}: DataGridBodyRowProps) => {
	const { renderRowDetail } = useDataGridContext();
	// No detail panel by default. With `enableExpanding` on but no
	// `renderRowDetail` supplied, expansion still toggles state (so the
	// consumer can drive their own UI off `row.getIsExpanded()`), but
	// nothing renders below the cells. Opt in by passing
	// `renderRowDetail` through `useDataGrid()`.
	//
	// Group-parent rows are explicitly excluded: their `expanded` state
	// already means "show child rows" (TanStack reveals them via the
	// row model), so calling `renderRowDetail(row)` here would paint
	// the first child's payload as a phantom detail under the group
	// label.
	const showDetail = expanded === true && renderRowDetail !== null && !row.getIsGrouped();
	const detailContent = showDetail ? renderRowDetail(row) : null;

	return (
		<div
			ref={ref}
			data-slot='data-grid-body-row'
			role='row'
			aria-selected={selected || undefined}
			aria-expanded={expanded || undefined}
			data-selected={selected || undefined}
			data-expanded={expanded || undefined}
			data-row-focused={isRowFocused || undefined}
			className={cn(
				'flex h-full flex-col border-b border-gray-200 transition-colors last:border-b-0 hover:bg-gray-50',
				// Row-mode focus highlight, background only. The blue tint
				// only shows through unpinned cells (which have a transparent
				// background); pinned cells carry their own opaque background
				// and the top/bottom edge stripe is painted per-cell —
				// see how `isRowFocused` is handled in `DataGridBodyRowCell`.
				isRowFocused && 'bg-blue-50',
				className,
			)}
			{...props}
		>
			{/* Cells stay laid out horizontally inside this now-vertical row
			    container. `flex-1 min-h-0` keeps them filling the row's
			    available height when the row is collapsed; when expanded,
			    the detail block below contributes its own natural height. */}
			<div className='flex min-h-0 flex-1'>
				<DataGridBodyRowCells
					row={row}
					columnPinning={columnPinning}
					columnVisibility={columnVisibility}
					columnOrder={columnOrder}
					selected={selected}
					expanded={expanded}
					grouping={grouping}
					groupedColumnMode={groupedColumnMode}
					editingColumnId={editingColumnId}
					enableEditing={enableEditing}
					setEditingCell={setEditingCell}
					focusedColumnId={focusedColumnId}
					isRowFocused={isRowFocused}
				/>
			</div>
			{showDetail && (
				<div data-slot='data-grid-body-row-detail' className='border-t border-gray-200 bg-gray-50/60 px-3 py-2'>
					{detailContent}
				</div>
			)}
		</div>
	);
};

/**
 * Memoized body row. The outer comparator (`areBodyRowPropsEqual`)
 * extends the inner cell-list comparator with the HTML attrs the
 * virtualizer's positioning wrapper writes onto the row (`className`,
 * `ref`, `data-index`). The split lets the virtualized parent render a
 * thin positioning wrapper around us — its per-scroll `top` / `height`
 * changes never reach this component, while we still re-render on the
 * state changes that affect cell ordering or per-row visuals.
 */
export const DataGridBodyRow = memo(DataGridBodyRowImpl, areBodyRowPropsEqual);
