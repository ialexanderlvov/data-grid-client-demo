import { type ReactNode, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { type ColumnDef, type Row } from '@tanstack/react-table';

import { DataGrid } from '../../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../../components/DataGrid/DataGridBody/DataGridBody';
import { DataGridGlobalFilter } from '../../components/DataGrid/DataGridFilters/DataGridGlobalFilter';
import { DataGridColumnVisibility } from '../../components/DataGrid/DataGridColumnVisibility/DataGridColumnVisibility';
import { DataGridPagination } from '../../components/DataGrid/DataGridPagination/DataGridPagination';
import { useDataGridSettingsRequired } from '../../components/DataGridSettings/DataGridSettingsContext';

import type { OffsetFetcher, QueryKeyFn } from '../entities/types';

const PAGE_SIZES = [25, 50, 100, 200] as const;

type Props<T> = {
	columns: ColumnDef<T>[];
	fetcher: OffsetFetcher<T>;
	queryKey: QueryKeyFn;
	/** Optional row-detail renderer forwarded to `<DataGrid />`. Lets demos
	 *  drive the expand panel content without bloating the strategy itself. */
	renderRowDetail?: (row: Row<T>) => ReactNode;
	/** Forwarded to `<DataGrid />` — `false` opts out of the auto-injected
	 *  expand-toggle column for demos that place the toggle inline. */
	injectExpandColumn?: boolean;
};

// Page-based pagination. Toolbar layout + page state lives here; the actual
// nav controls (first / prev / jump / next / last + page-size selector) are
// in `<DataGridPagination />` so any other consumer that drives external
// page state can reuse the same shell.
export const OffsetStrategy = <T,>({ columns, fetcher, queryKey, renderRowDetail, injectExpandColumn }: Props<T>) => {
	const { settings } = useDataGridSettingsRequired();
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[1]);

	const params = useMemo(() => ({ page, pageSize }), [page, pageSize]);
	const { data, isFetching, error } = useQuery({
		queryKey: queryKey(params as never),
		queryFn: ({ signal }) => fetcher(params, undefined, signal),
		placeholderData: keepPreviousData,
	});

	const rows = useMemo<T[]>(() => data?.items ?? [], [data?.items]);
	const total = data?.total ?? 0;
	const pageCount = data?.pageCount ?? 1;

	const grid = useDataGrid<T>({
		...settings,
		data: rows,
		columns,
		renderRowDetail,
		injectExpandColumn,
	});

	if (error) return <div className='p-4 text-red-600'>Failed to load</div>;

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<T> grid={grid}>
				<div className='flex flex-wrap items-center gap-3 text-sm text-gray-700'>
					<DataGridGlobalFilter />
					<DataGridColumnVisibility />
					<span className='text-gray-500'>
						Total {total.toLocaleString()} · Page {page} / {pageCount}
					</span>
					{isFetching && <span className='text-blue-600'>Loading…</span>}
					<DataGridPagination
						className='ml-auto'
						page={page}
						pageCount={pageCount}
						pageSize={pageSize}
						pageSizes={PAGE_SIZES}
						isLoading={isFetching}
						onPageChange={setPage}
						onPageSizeChange={(next) => {
							setPageSize(next);
							setPage(1);
						}}
					/>
				</div>
				<DataGridRoot>
					<DataGridHeader />
					<DataGridBody />
				</DataGridRoot>
			</DataGrid>
		</div>
	);
};
