import type { CellContext, ColumnDef } from '@tanstack/react-table';

// Demo-only column transformer: layers numeric aggregation functions onto
// the transactions columns so the row-grouping demo has meaningful values
// to roll up under the virtual parent rows.
type AccessorColumn = ColumnDef<unknown> & { accessorKey?: string };

const accessorKeyOf = (col: ColumnDef<unknown>): string | undefined => (col as AccessorColumn).accessorKey;

// Formats a number with the row's currency suffix (`amount` / `fee` /
// `balanceAfter`). Falls back to `toLocaleString` when no currency is
// available (group / aggregate rows have no concrete currency).
const formatMoney = (value: number, currency?: string) =>
	currency ? `${value.toLocaleString()} ${currency}` : value.toLocaleString();

export const transactionsWithAggregations = (columns: ColumnDef<unknown>[]): ColumnDef<unknown>[] =>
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
		return col;
	});
