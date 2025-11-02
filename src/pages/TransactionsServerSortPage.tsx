import { useCallback, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { type ColumnDef, type ColumnFiltersState, type SortingState, type Updater } from '@tanstack/react-table';

import { getApiTransactions, getGetApiTransactionsQueryKey } from '../api/generated/transactions/transactions';
import type { Transactions } from '../api/generated/model/transactions';
import type { GetApiTransactionsParams } from '../api/generated/model/getApiTransactionsParams';

import { DataGrid } from '../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../components/DataGrid/DataGridBody/DataGridBody';
import { DataGridGlobalFilter } from '../components/DataGrid/DataGridFilters/DataGridGlobalFilter';
import { DataGridPagination } from '../components/DataGrid/DataGridPagination/DataGridPagination';
import { useDataGridSettingsRequired } from '../components/DataGridSettings/DataGridSettingsContext';

const PAGE_SIZE = 50;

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
	{ accessorKey: 'amount', header: 'Amount', size: 110, meta: { filterVariant: 'range' } },
	{ accessorKey: 'currency', header: 'Currency', size: 90 },
	{ accessorKey: 'country', header: 'Country', size: 90 },
	{ accessorKey: 'city', header: 'City', size: 160 },
];

// Serialize TanStack's `SortingState` into the mock server's
// `?sort=field:asc,field2:desc` format. Returns `undefined` when nothing is
// sorted so we don't send an empty `sort=` param.
const buildSortParam = (sorting: SortingState): string | undefined =>
	sorting.length === 0 ? undefined : sorting.map((s) => `${s.id}:${s.desc ? 'desc' : 'asc'}`).join(',');

// Translate TanStack's `ColumnFiltersState` into the server's repeated
// `?filter[col]=value` params. Range filters land as a pair of `from`/`to`
// keys (the mock store expects multi-value), select / text filters as a
// single value. Returns a fresh params object each call so the query key
// changes and React Query refetches.
const buildFilterParams = (filters: ColumnFiltersState): Record<string, string> => {
	const out: Record<string, string> = {};
	for (const f of filters) {
		const v = f.value;
		if (Array.isArray(v)) {
			const [min, max] = v as [unknown, unknown];
			const parts: string[] = [];
			if (min !== undefined && min !== '') parts.push(`>=${String(min)}`);
			if (max !== undefined && max !== '') parts.push(`<=${String(max)}`);
			if (parts.length > 0) out[`filter[${f.id}]`] = parts.join(',');
		} else if (v !== undefined && v !== null && v !== '') {
			out[`filter[${f.id}]`] = String(v);
		}
	}
	return out;
};

export const TransactionsServerSortPage = () => {
	const { settings } = useDataGridSettingsRequired();
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [globalFilter, setGlobalFilter] = useState<string>('');
	const [page, setPage] = useState(1);

	const sortParam = useMemo(() => buildSortParam(sorting), [sorting]);
	const filterParams = useMemo(() => buildFilterParams(columnFilters), [columnFilters]);
	const params = useMemo<GetApiTransactionsParams>(
		() => ({
			page,
			pageSize: PAGE_SIZE,
			sort: sortParam,
			...(globalFilter ? { q: globalFilter } : {}),
			...filterParams,
		}),
		[page, sortParam, globalFilter, filterParams],
	);

	// `keepPreviousData` keeps the current rows visible while a new sort /
	// filter / page is refetching — otherwise the table would flash to
	// "0 rows" for the duration of the request (very visible with the
	// simulated latency).
	const { data, isFetching, error } = useQuery({
		queryKey: getGetApiTransactionsQueryKey(params),
		queryFn: ({ signal }) => getApiTransactions(params, undefined, signal),
		placeholderData: keepPreviousData,
	});

	// Any sort / filter change invalidates the current page offset — page 7
	// of one view is a completely different set of rows under another. Snap
	// back to page 1 so the user lands on the top of the new ordering.
	const handleSortingChange = useCallback((updater: Updater<SortingState>) => {
		setSorting((prev) => (typeof updater === 'function' ? updater(prev) : updater));
		setPage(1);
	}, []);

	const handleColumnFiltersChange = useCallback((updater: Updater<ColumnFiltersState>) => {
		setColumnFilters((prev) => (typeof updater === 'function' ? updater(prev) : updater));
		setPage(1);
	}, []);

	const handleGlobalFilterChange = useCallback((updater: Updater<unknown>) => {
		setGlobalFilter((prev) => {
			const next = typeof updater === 'function' ? updater(prev) : updater;
			return typeof next === 'string' ? next : '';
		});
		setPage(1);
	}, []);

	// Plug controlled sort + filter state + the manual flags into TanStack
	// via the `options` passthrough. `manualSorting` / `manualFiltering`
	// tell the table not to mutate rows locally — the server returns them
	// already sorted / filtered.
	const tableOptions = useMemo(
		() => ({
			manualSorting: true as const,
			manualFiltering: true as const,
			state: { sorting, columnFilters, globalFilter },
			onSortingChange: handleSortingChange,
			onColumnFiltersChange: handleColumnFiltersChange,
			onGlobalFilterChange: handleGlobalFilterChange,
		}),
		[sorting, columnFilters, globalFilter, handleSortingChange, handleColumnFiltersChange, handleGlobalFilterChange],
	);

	const rows = data?.items ?? [];

	const grid = useDataGrid<Transactions>({
		...settings,
		data: rows,
		columns,
		options: tableOptions,
	});

	if (error) {
		return <div className='p-4 text-red-600'>Failed to load transactions</div>;
	}

	const total = data?.total ?? 0;
	const pageCount = data?.pageCount ?? 1;
	const sortLabel = sortParam ?? '(none)';
	const filterLabel =
		Object.keys(filterParams).length === 0 && !globalFilter
			? '(none)'
			: [globalFilter ? `q=${globalFilter}` : null, ...Object.entries(filterParams).map(([k, v]) => `${k}=${v}`)]
					.filter(Boolean)
					.join(' & ');

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<Transactions> grid={grid}>
				{/* Toolbar must live inside <DataGrid> — `DataGridGlobalFilter`
				    reads the table from context. */}
				<div className='flex flex-wrap items-center gap-3 text-sm text-gray-700'>
					<DataGridGlobalFilter placeholder='Search transactions…' />
					<span className='text-gray-500'>
						Total {total.toLocaleString()} · Page {page} / {pageCount}
					</span>
					{isFetching && <span className='text-blue-600'>Refetching…</span>}
					<DataGridPagination
						className='ml-auto'
						page={page}
						pageCount={pageCount}
						pageSize={PAGE_SIZE}
						pageSizes={null}
						isLoading={isFetching}
						onPageChange={setPage}
					/>
				</div>
				<div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500'>
					<span>
						Server sort: <code className='rounded bg-gray-100 px-1.5 py-0.5 font-mono'>{sortLabel}</code>
					</span>
					<span>
						Server filter: <code className='rounded bg-gray-100 px-1.5 py-0.5 font-mono'>{filterLabel}</code>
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
