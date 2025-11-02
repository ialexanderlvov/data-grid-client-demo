import type { ColumnDef } from '@tanstack/react-table';
import { ChevronDown, ChevronRight } from 'lucide-react';

/**
 * Reserved id for the auto-injected expand-toggle column. Like the
 * select column, this one is locked down — non-sortable,
 * non-hideable, non-resizable, non-pinnable — and the header /
 * DnD pipeline skips it by id. `useTanstackTable` auto-pins it to
 * the far left whenever `enableExpanding` is on.
 */
export const EXPAND_COLUMN_ID = '__expand__';

/** Center the toggle button horizontally inside its narrow cell. */
const cellWrapperStyle = { display: 'flex', justifyContent: 'center', width: '100%' };

/** Shared button styling for both the header (expand-all) and the
 *  per-row toggles. */
const ICON_BTN =
	'inline-flex size-6 items-center justify-center rounded text-gray-500 hover:bg-gray-200 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-30';

/**
 * Auto-injected expand-toggle column. The header renders an
 * "expand all / collapse all" button driven by
 * `table.getIsAllRowsExpanded()`; each row's cell renders a per-row
 * toggle that's disabled when `row.getCanExpand()` is false.
 */
export const expandColumn: ColumnDef<unknown> = {
	id: EXPAND_COLUMN_ID,
	size: 40,
	minSize: 40,
	maxSize: 40,
	enableSorting: false,
	enableHiding: false,
	enableResizing: false,
	enablePinning: false,
	header: ({ table }) => (
		<div style={cellWrapperStyle}>
			<button
				type='button'
				onClick={table.getToggleAllRowsExpandedHandler()}
				aria-label={table.getIsAllRowsExpanded() ? 'Collapse all rows' : 'Expand all rows'}
				className={ICON_BTN}
			>
				{table.getIsAllRowsExpanded() ? <ChevronDown className='size-4' /> : <ChevronRight className='size-4' />}
			</button>
		</div>
	),
	cell: ({ row }) => {
		const canExpand = row.getCanExpand();
		const expanded = row.getIsExpanded();
		return (
			<div style={cellWrapperStyle}>
				<button
					type='button'
					onClick={canExpand ? row.getToggleExpandedHandler() : undefined}
					disabled={!canExpand}
					aria-label={expanded ? 'Collapse row' : 'Expand row'}
					aria-expanded={expanded}
					className={ICON_BTN}
				>
					{expanded ? <ChevronDown className='size-4' /> : <ChevronRight className='size-4' />}
				</button>
			</div>
		);
	},
};
