import { useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { type CellContext, type ColumnDef } from '@tanstack/react-table';

import { getApiTransactions, getGetApiTransactionsQueryKey } from '../api/generated/transactions/transactions';
import type { Transactions } from '../api/generated/model/transactions';

import { DataGrid } from '../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../components/DataGrid/DataGridBody/DataGridBody';
import { useDataGridSettingsRequired } from '../components/DataGridSettings/DataGridSettingsContext';

const PAGE_SIZE = 50;

type RandomRow = Partial<Transactions> & { __loaded: boolean };

const PLACEHOLDER_ROW: RandomRow = { __loaded: false };

const loadedRowsCache = new Map<number, RandomRow>();

const skeletonCell = () => <div className='h-3 w-3/4 animate-pulse rounded bg-gray-200' />;

const cellOf =
	(key: keyof Transactions) =>
	({ row }: CellContext<RandomRow, unknown>) => {
		if (!row.original.__loaded) return skeletonCell();
		const value = row.original[key];
		return value == null ? '' : String(value);
	};

// Description cell renders wrapped multi-line text. The inner div opts out of
// the row cell's default `whitespace-nowrap`, so row height varies per record
// — exactly what `measureElement` is there to handle.
const descriptionCell = ({ row }: CellContext<RandomRow, unknown>) => {
	if (!row.original.__loaded) {
		return (
			<div className='flex w-full flex-col gap-1.5'>
				<div className='h-3 w-full animate-pulse rounded bg-gray-200' />
				<div className='h-3 w-4/5 animate-pulse rounded bg-gray-200' />
			</div>
		);
	}
	return <div className='whitespace-normal py-1 leading-snug text-gray-800'>{row.original.description ?? ''}</div>;
};

const columns: ColumnDef<RandomRow>[] = [
	{ accessorKey: 'id', header: 'ID', cell: cellOf('id'), size: 140 },
	{ accessorKey: 'createdAt', header: 'Created at', cell: cellOf('createdAt'), size: 200 },
	{ accessorKey: 'merchant', header: 'Merchant', cell: cellOf('merchant'), size: 180 },
	{ accessorKey: 'amount', header: 'Amount', cell: cellOf('amount'), size: 110 },
	{ accessorKey: 'currency', header: 'Currency', cell: cellOf('currency'), size: 90 },
	{ accessorKey: 'description', header: 'Description', cell: descriptionCell, size: 320 },
];

export const TransactionsDynamicPage = () => {
	const { settings } = useDataGridSettingsRequired();
	const [range, setRange] = useState({ startIndex: 0, endIndex: PAGE_SIZE - 1 });

	const visiblePages = useMemo(() => {
		const startPage = Math.floor(range.startIndex / PAGE_SIZE);
		const endPage = Math.floor(range.endIndex / PAGE_SIZE);
		const set = new Set<number>([0]);
		for (let p = startPage; p <= endPage; p++) set.add(p);
		return [...set].sort((a, b) => a - b);
	}, [range]);

	const queries = useQueries({
		queries: visiblePages.map((pageIndex) => ({
			queryKey: getGetApiTransactionsQueryKey({ page: pageIndex + 1, pageSize: PAGE_SIZE }),
			queryFn: ({ signal }: { signal?: AbortSignal }) =>
				getApiTransactions({ page: pageIndex + 1, pageSize: PAGE_SIZE }, undefined, signal),
			staleTime: 5 * 60_000,
		})),
	});

	const firstPageIdx = visiblePages.indexOf(0);
	const firstPage = firstPageIdx >= 0 ? queries[firstPageIdx] : undefined;
	const totalCount = firstPage?.data?.total ?? 0;

	const loadedRows = useMemo(() => {
		const map = new Map<number, RandomRow>();
		queries.forEach((q, i) => {
			const page = q.data;
			if (!page) return;
			const offset = visiblePages[i] * PAGE_SIZE;
			page.items.forEach((item, j) => {
				const idx = offset + j;
				let cached = loadedRowsCache.get(idx);
				if (!cached || cached.id !== item.id) {
					cached = { ...item, __loaded: true };
					loadedRowsCache.set(idx, cached);
				}
				map.set(idx, cached);
			});
		});
		return map;
	}, [queries, visiblePages]);

	const data = useMemo<RandomRow[]>(() => {
		if (!totalCount) return [];
		const arr: RandomRow[] = new Array(totalCount);
		for (let i = 0; i < totalCount; i++) {
			arr[i] = loadedRows.get(i) ?? PLACEHOLDER_ROW;
		}
		return arr;
	}, [totalCount, loadedRows]);

	const grid = useDataGrid<RandomRow>({
		...settings,
		data,
		columns,
		enableRowVirtualization: true,
		enableDynamicRowHeights: true,
		estimateRowHeight: 80,
		onVisibleRowRangeChange: setRange,
	});

	if (firstPage?.isLoading) return <div className='p-4 text-gray-500'>Loading…</div>;
	if (firstPage?.error) return <div className='p-4 text-red-600'>Failed to load transactions</div>;

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<div className='flex flex-wrap items-center gap-4 text-sm text-gray-700'>
				<span className='text-gray-500'>
					Loaded {loadedRows.size.toLocaleString()} / Total {totalCount.toLocaleString()}
				</span>
				<span className='text-gray-500'>Visible pages: {visiblePages.join(', ')}</span>
				<span className='text-gray-500'>
					Range: {range.startIndex.toLocaleString()}–{range.endIndex.toLocaleString()}
				</span>
				<span className='text-gray-400'>estimate = 80px, real heights vary — virtualizer measures and corrects</span>
			</div>
			<div className='min-h-0 flex-1'>
				<DataGrid<RandomRow> grid={grid}>
					<DataGridRoot>
						<DataGridHeader />
						<DataGridBody />
					</DataGridRoot>
				</DataGrid>
			</div>
		</div>
	);
};
