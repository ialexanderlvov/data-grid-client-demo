import { useMemo } from 'react';
import { type ColumnDef } from '@tanstack/react-table';

import { useGetApiTransactionsAll } from '../api/generated/transactions/transactions';
import type { Transactions } from '../api/generated/model/transactions';

import { DataGrid } from '../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../components/DataGrid/DataGridBody/DataGridBody';
import { useDataGridSettingsRequired } from '../components/DataGridSettings/DataGridSettingsContext';

const columns: ColumnDef<Transactions>[] = [
	{ accessorKey: 'id', header: 'ID', size: 140 },
	{ accessorKey: 'createdAt', header: 'Created at', size: 220 },
	{ accessorKey: 'merchant', header: 'Merchant', size: 220 },
	{ accessorKey: 'category', header: 'Category', size: 140 },
	{ accessorKey: 'type', header: 'Type', size: 110 },
	{ accessorKey: 'status', header: 'Status', size: 110 },
	{ accessorKey: 'amount', header: 'Amount', size: 110 },
	{ accessorKey: 'currency', header: 'Currency', size: 90 },
	{ accessorKey: 'country', header: 'Country', size: 90 },
	{ accessorKey: 'city', header: 'City', size: 160 },
];

export const TransactionsAllPage = () => {
	const { settings } = useDataGridSettingsRequired();
	const { data, isLoading, error } = useGetApiTransactionsAll();

	const rows = useMemo(() => data?.items ?? [], [data?.items]);

	const grid = useDataGrid<Transactions>({ ...settings, data: rows, columns });

	if (isLoading) {
		return <div className='p-4 text-gray-500'>Loading all transactions in one request…</div>;
	}
	if (error) {
		return <div className='p-4 text-red-600'>Failed to load transactions</div>;
	}

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<div className='flex flex-wrap items-center gap-4 text-sm text-gray-700'>
				<span className='text-gray-500'>
					Rows in memory: {rows.length.toLocaleString()} (single request to /api/transactions/all)
				</span>
				{!settings.enableRowVirtualization && (
					<span className='text-amber-700'>
						Warning: rendering {rows.length.toLocaleString()} DOM rows — UI will jank
					</span>
				)}
			</div>
			<div className='min-h-0 flex-1'>
				<DataGrid<Transactions> grid={grid}>
					<DataGridRoot>
						<DataGridHeader />
						<DataGridBody />
					</DataGridRoot>
				</DataGrid>
			</div>
		</div>
	);
};
