import type { CellContext, ColumnDef } from '@tanstack/react-table';

import { RowExpandToggle } from '../../../components/DataGrid/DataGridExpanding/RowExpandToggle';

type AccessorColumn = ColumnDef<unknown> & { accessorKey?: string };

const accessorKeyOf = (col: ColumnDef<unknown>): string | undefined => (col as AccessorColumn).accessorKey;

const formatMoney = (value: number, currency?: string) =>
	currency ? `${value.toLocaleString()} ${currency}` : value.toLocaleString();

// Composite demo transformer: layers grouping aggregations onto numeric
// columns AND drops a `<RowExpandToggle />` into the `createdAt` cell for
// **leaf rows only** so the user can pop a detail panel under any
// transaction. Group parents skip the toggle (they get the chevron in the
// grouped cell + the group-cell branch in `DataGridBodyRowCell` already).
export const transactionsGroupAndExpand = (columns: ColumnDef<unknown>[]): ColumnDef<unknown>[] =>
	columns.map((col) => {
		const key = accessorKeyOf(col);

		if (key === 'amount' || key === 'fee' || key === 'balanceAfter') {
			return {
				...col,
				aggregationFn: 'sum',
				cell: ({ row, getValue }: CellContext<unknown, unknown>) => {
					const value = getValue();
					if (typeof value !== 'number') return value == null ? '' : String(value);
					const currency = (row.original as { currency?: string } | undefined)?.currency;
					return formatMoney(value, currency);
				},
				aggregatedCell: ({ getValue }: CellContext<unknown, unknown>) => {
					const value = getValue();
					if (typeof value !== 'number') return value == null ? '' : String(value);
					return <span className='text-emerald-700'>Σ {formatMoney(value)}</span>;
				},
			};
		}

		if (key === 'createdAt') {
			return {
				...col,
				cell: ({ row, cell, getValue }: CellContext<unknown, unknown>) => {
					const value = String(getValue() ?? '');
					// Group label / aggregated / placeholder cells skip the inline
					// toggle: the parent row's chevron lives in the group label
					// (built by `DataGridBodyRowCell`), and aggregated / placeholder
					// cells shouldn't act as expand triggers.
					if (cell.getIsAggregated() || cell.getIsGrouped() || cell.getIsPlaceholder()) {
						return value;
					}
					return (
						<div className='flex min-w-0 items-center gap-1.5'>
							<RowExpandToggle row={row} />
							<span className='min-w-0 truncate'>{value}</span>
						</div>
					);
				},
			};
		}

		return col;
	});
