import type { CellContext, ColumnDef } from '@tanstack/react-table';

import { RowExpandToggle } from '../../../components/DataGrid/DataGridExpanding/RowExpandToggle';

type AccessorColumn = ColumnDef<unknown> & { accessorKey?: string; id?: string };

const isFullName = (col: AccessorColumn) => col.id === 'fullName' || col.accessorKey === 'fullName';

// Demo-only column transformer: finds the `fullName` column and wraps its
// cell renderer so the `<RowExpandToggle />` sits inline next to the name.
// Used by the `expandable-inline` demo to showcase the
// `injectExpandColumn={false}` opt-out pattern.
export const fullNameWithExpandToggle = (columns: ColumnDef<unknown>[]): ColumnDef<unknown>[] =>
	columns.map((col) => {
		const c = col as AccessorColumn;
		if (!isFullName(c)) return col;
		return {
			...col,
			cell: (ctx: CellContext<unknown, unknown>) => {
				const value = ctx.getValue();
				return (
					<div className='flex min-w-0 items-center gap-1.5'>
						<RowExpandToggle row={ctx.row} />
						<span className='min-w-0 truncate'>{value == null ? '' : String(value)}</span>
					</div>
				);
			},
		};
	});
