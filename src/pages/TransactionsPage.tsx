import { useCallback, useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';

import {
	getApiTransactionsInfinite,
	getGetApiTransactionsInfiniteQueryKey,
} from '../api/generated/transactions/transactions';
import type { Transactions } from '../api/generated/model/transactions';

import { DataGrid } from '../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../components/DataGrid/DataGridBody/DataGridBody';
import { useDataGridSettingsRequired } from '../components/DataGridSettings/DataGridSettingsContext';

const PAGE_SIZE = 50;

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

export const TransactionsPage = () => {
	const { settings } = useDataGridSettingsRequired();

	const { data, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, isLoading, error } = useInfiniteQuery({
		queryKey: getGetApiTransactionsInfiniteQueryKey({ limit: PAGE_SIZE }),
		queryFn: ({ pageParam, signal }) =>
			getApiTransactionsInfinite({ offset: pageParam as number, limit: PAGE_SIZE }, undefined, signal),
		initialPageParam: 0,
		getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
	});

	const rows = useMemo<Transactions[]>(() => data?.pages.flatMap((page) => page.items) ?? [], [data?.pages]);

	const handleReachBottom = useCallback(() => {
		fetchNextPage();
	}, [fetchNextPage]);

	const grid = useDataGrid<Transactions>({
		...settings,
		data: rows,
		columns,
		onReachBottom: handleReachBottom,
		reachBottomEnabled: hasNextPage && !isFetching,
		reachBottomThreshold: 400,
	});

	if (isLoading) {
		return <div className='p-4 text-gray-500'>Loading…</div>;
	}
	if (error) {
		return <div className='p-4 text-red-600'>Failed to load transactions</div>;
	}

	const totalLoaded = rows.length;
	const totalAvailable = data?.pages[0]?.total ?? totalLoaded;

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<div className='flex items-center gap-3 text-sm text-gray-700'>
				<span className='text-gray-500'>
					Loaded {totalLoaded.toLocaleString()} / {totalAvailable.toLocaleString()}
				</span>
				{isFetchingNextPage && <span className='text-gray-500'>Loading more…</span>}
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
