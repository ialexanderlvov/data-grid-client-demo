import { useMemo } from 'react';
import { type ColumnDef } from '@tanstack/react-table';

import { useGetApiTransactionsAll } from '../api/generated/transactions/transactions';
import type { Transactions } from '../api/generated/model/transactions';

import { DataGrid } from '../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../components/DataGrid/DataGridBody/DataGridBody';
import { DataGridGlobalFilter } from '../components/DataGrid/DataGridFilters/DataGridGlobalFilter';
import { useDataGridSettingsRequired } from '../components/DataGridSettings/DataGridSettingsContext';

const columns: ColumnDef<Transactions>[] = [
	{ accessorKey: 'id', header: 'ID', size: 140 },
	{ accessorKey: 'createdAt', header: 'Created at', size: 220 },
	{ accessorKey: 'merchant', header: 'Merchant', size: 220 },
	{
		accessorKey: 'category',
		header: 'Category',
		size: 140,
		meta: {
			filterVariant: 'select',
			filterOptions: [
				{ value: 'groceries', label: 'Groceries' },
				{ value: 'restaurants', label: 'Restaurants' },
				{ value: 'transport', label: 'Transport' },
				{ value: 'utilities', label: 'Utilities' },
				{ value: 'entertainment', label: 'Entertainment' },
				{ value: 'shopping', label: 'Shopping' },
				{ value: 'travel', label: 'Travel' },
			],
		},
	},
	{
		accessorKey: 'type',
		header: 'Type',
		size: 110,
		meta: {
			filterVariant: 'select',
			filterOptions: [
				{ value: 'debit', label: 'debit' },
				{ value: 'credit', label: 'credit' },
				{ value: 'refund', label: 'refund' },
				{ value: 'transfer', label: 'transfer' },
			],
		},
	},
	{
		accessorKey: 'status',
		header: 'Status',
		size: 110,
		meta: {
			filterVariant: 'select',
			filterOptions: [
				{ value: 'pending', label: 'pending' },
				{ value: 'posted', label: 'posted' },
				{ value: 'failed', label: 'failed' },
				{ value: 'reversed', label: 'reversed' },
			],
		},
	},
	{
		accessorKey: 'amount',
		header: 'Amount',
		size: 110,
		// `inNumberRange` is TanStack's built-in filter fn for `[min, max]`
		// tuples — the popover writes that shape under the hood.
		filterFn: 'inNumberRange',
		meta: { filterVariant: 'range' },
	},
	{ accessorKey: 'currency', header: 'Currency', size: 90 },
	{ accessorKey: 'country', header: 'Country', size: 90 },
	{ accessorKey: 'city', header: 'City', size: 160 },
];

// Client-side filtering demo. The whole dataset (10k rows) lives in memory
// after a single request to `/api/transactions/all`; TanStack's
// `getFilteredRowModel` (registered by `useDataGrid` up-front) runs the
// filters synchronously on every state change — no network round-trip,
// instant response even on full keystrokes. Pair with the virtualizer so
// rendering 10k DOM rows doesn't tank scroll.
export const TransactionsClientFilterPage = () => {
	const { settings } = useDataGridSettingsRequired();
	const { data, isLoading, error } = useGetApiTransactionsAll();

	const rows = useMemo(() => data?.items ?? [], [data?.items]);

	const grid = useDataGrid<Transactions>({ ...settings, data: rows, columns });

	if (isLoading) {
		return <div className='p-4 text-gray-500'>Loading 10k transactions…</div>;
	}
	if (error) {
		return <div className='p-4 text-red-600'>Failed to load transactions</div>;
	}

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<Transactions> grid={grid}>
				{/* Toolbar must live inside <DataGrid> — `DataGridGlobalFilter`
				    reads the table from context. */}
				<div className='flex flex-wrap items-center gap-3 text-sm text-gray-700'>
					<DataGridGlobalFilter placeholder='Search transactions…' />
					<span className='text-gray-500'>
						Loaded {rows.length.toLocaleString()} rows · all filtering happens in the browser
					</span>
				</div>
				<DataGridRoot>
					<DataGridHeader />
					<DataGridBody />
				</DataGridRoot>
			</DataGrid>
		</div>
	);
};
