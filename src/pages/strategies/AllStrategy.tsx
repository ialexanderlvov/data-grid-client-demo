import { type ReactNode, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef, type Row } from '@tanstack/react-table';

import { DataGrid } from '../../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../../components/DataGrid/DataGridBody/DataGridBody';
import { DataGridGlobalFilter } from '../../components/DataGrid/DataGridFilters/DataGridGlobalFilter';
import { DataGridColumnVisibility } from '../../components/DataGrid/DataGridColumnVisibility/DataGridColumnVisibility';
import { useDataGridSettingsRequired } from '../../components/DataGridSettings/DataGridSettingsContext';

import type { AllFetcher, QueryKeyFn } from '../entities/types';

type Props<T> = {
	columns: ColumnDef<T>[];
	fetcher: AllFetcher<T>;
	queryKey: QueryKeyFn;
	renderRowDetail?: (row: Row<T>) => ReactNode;
	injectExpandColumn?: boolean;
};

// Load the whole dataset in a single request — TanStack does any filtering /
// sorting client-side. Pair with the virtualizer (defaults flip it on for
// these routes) so the body doesn't render thousands of DOM rows.
export const AllStrategy = <T,>({ columns, fetcher, queryKey, renderRowDetail, injectExpandColumn }: Props<T>) => {
	const { settings } = useDataGridSettingsRequired();
	const { data, isLoading, error } = useQuery({
		queryKey: queryKey(),
		queryFn: ({ signal }) => fetcher(undefined, undefined, signal),
	});

	const rows = useMemo<T[]>(() => data?.items ?? [], [data?.items]);

	const grid = useDataGrid<T>({
		...settings,
		data: rows,
		columns,
		renderRowDetail,
		injectExpandColumn,
	});

	if (isLoading) return <div className='p-4 text-gray-500'>Loading all rows…</div>;
	if (error) return <div className='p-4 text-red-600'>Failed to load</div>;

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<T> grid={grid}>
				<div className='flex flex-wrap items-center gap-3 text-sm text-gray-700'>
					<DataGridGlobalFilter />
					<DataGridColumnVisibility />
					<span className='text-gray-500'>{rows.length.toLocaleString()} rows in memory</span>
					{!settings.enableRowVirtualization && rows.length > 500 && (
						<span className='text-amber-700'>⚠ {rows.length.toLocaleString()} DOM rows — enable virtualization</span>
					)}
				</div>
				<DataGridRoot>
					<DataGridHeader />
					<DataGridBody />
				</DataGridRoot>
			</DataGrid>
		</div>
	);
};
