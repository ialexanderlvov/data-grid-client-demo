import { type ReactNode, useCallback, useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { type ColumnDef, type Row } from '@tanstack/react-table';

import { DataGrid } from '../../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../../components/DataGrid/DataGridBody/DataGridBody';
import { DataGridGlobalFilter } from '../../components/DataGrid/DataGridFilters/DataGridGlobalFilter';
import { DataGridColumnVisibility } from '../../components/DataGrid/DataGridColumnVisibility/DataGridColumnVisibility';
import { useDataGridSettingsRequired } from '../../components/DataGridSettings/DataGridSettingsContext';

import type { InfiniteFetcher, QueryKeyFn } from '../entities/types';

const LIMIT = 50;

type Props<T> = {
	columns: ColumnDef<T>[];
	fetcher: InfiniteFetcher<T>;
	queryKey: QueryKeyFn;
	renderRowDetail?: (row: Row<T>) => ReactNode;
	injectExpandColumn?: boolean;
};

// Offset-based infinite scroll. `useInfiniteQuery` walks pages on reach-bottom;
// the grid concatenates them into one virtualized list.
export const InfiniteStrategy = <T,>({ columns, fetcher, queryKey, renderRowDetail, injectExpandColumn }: Props<T>) => {
	const { settings } = useDataGridSettingsRequired();

	const { data, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, isLoading, error } = useInfiniteQuery({
		queryKey: queryKey({ limit: LIMIT } as never),
		queryFn: ({ pageParam, signal }) => fetcher({ offset: pageParam as number, limit: LIMIT }, undefined, signal),
		initialPageParam: 0,
		getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
	});

	const rows = useMemo<T[]>(() => data?.pages.flatMap((p) => p.items) ?? [], [data?.pages]);

	const onReachBottom = useCallback(() => {
		fetchNextPage();
	}, [fetchNextPage]);

	const grid = useDataGrid<T>({
		...settings,
		data: rows,
		columns,
		onReachBottom,
		reachBottomEnabled: hasNextPage && !isFetching,
		renderRowDetail,
		injectExpandColumn,
	});

	if (isLoading) return <div className='p-4 text-gray-500'>Loading…</div>;
	if (error) return <div className='p-4 text-red-600'>Failed to load</div>;

	const totalAvailable = data?.pages[0]?.total ?? rows.length;

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<T> grid={grid}>
				<div className='flex flex-wrap items-center gap-3 text-sm text-gray-700'>
					<DataGridGlobalFilter />
					<DataGridColumnVisibility />
					<span className='text-gray-500'>
						Loaded {rows.length.toLocaleString()} / {totalAvailable.toLocaleString()}
					</span>
					{isFetchingNextPage && <span className='text-blue-600'>Fetching next page…</span>}
				</div>
				<DataGridRoot>
					<DataGridHeader />
					<DataGridBody />
				</DataGridRoot>
			</DataGrid>
		</div>
	);
};
