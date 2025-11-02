import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { type ColumnDef, type Row } from '@tanstack/react-table';

import { DataGrid } from '../../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../../components/DataGrid/DataGridBody/DataGridBody';
import { DataGridGlobalFilter } from '../../components/DataGrid/DataGridFilters/DataGridGlobalFilter';
import { DataGridColumnVisibility } from '../../components/DataGrid/DataGridColumnVisibility/DataGridColumnVisibility';
import { useDataGridSettingsRequired } from '../../components/DataGridSettings/DataGridSettingsContext';
import type { DataGridVisibleRowRange } from '../../components/DataGrid/DataGrid/DataGrid.props';

import type { CursorFetcher, CursorResponse, QueryKeyFn } from '../entities/types';

const LIMIT = 50;
const PREFETCH_THRESHOLD = 5;
const ROW_HEIGHT_FALLBACK = 36;

type Props<T> = {
	columns: ColumnDef<T>[];
	fetcher: CursorFetcher<T>;
	queryKey: QueryKeyFn;
	renderRowDetail?: (row: Row<T>) => ReactNode;
	injectExpandColumn?: boolean;
};

// `id` is the cursor field on every mock entity, but the generic `T` here
// is `unknown` from the entity registry — reach in via a cast at the few
// call sites that need it.
const idOf = (row: unknown): string | undefined => (row as { id?: string } | undefined)?.id;

// Cursor pagination with bidirectional scroll — forward fetch on near-bottom,
// backward fetch on near-top, compensating `scrollTop` so the user's view
// stays put after a prepend.
export const CursorStrategy = <T,>({ columns, fetcher, renderRowDetail, injectExpandColumn }: Props<T>) => {
	const { settings } = useDataGridSettingsRequired();
	const scrollContainerRef = useRef<HTMLDivElement | null>(null);
	const rowHeight = settings.estimateRowHeight ?? ROW_HEIGHT_FALLBACK;

	const [items, setItems] = useState<T[]>([]);
	const [hasNext, setHasNext] = useState(true);
	const [hasPrev, setHasPrev] = useState(false);
	const [total, setTotal] = useState(0);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<unknown>(null);
	const isFetchingRef = useRef(false);

	// Prepends shift every row down by N; compensate scrollTop to keep the
	// visible window anchored.
	const pendingPrependRef = useRef(0);
	useEffect(() => {
		const pending = pendingPrependRef.current;
		if (pending > 0 && scrollContainerRef.current) {
			scrollContainerRef.current.scrollTop += pending * rowHeight;
		}
		pendingPrependRef.current = 0;
	}, [items, rowHeight]);

	useEffect(() => {
		let cancelled = false;
		const init = async () => {
			try {
				setIsLoading(true);
				const res: CursorResponse<T> = await fetcher({ direction: 'forward', limit: LIMIT });
				if (cancelled) return;
				setItems(res.items);
				setHasNext(res.nextCursor !== null);
				setHasPrev(false);
				setTotal(res.total);
			} catch (e) {
				if (!cancelled) setError(e);
			} finally {
				if (!cancelled) setIsLoading(false);
			}
		};
		init();
		return () => {
			cancelled = true;
		};
	}, [fetcher]);

	const fetchMore = useCallback(
		async (direction: 'forward' | 'backward') => {
			if (isFetchingRef.current) return;
			if (direction === 'forward' && !hasNext) return;
			if (direction === 'backward' && !hasPrev) return;
			isFetchingRef.current = true;
			try {
				const cursor = direction === 'forward' ? idOf(items[items.length - 1]) : idOf(items[0]);
				if (!cursor) return;
				const res: CursorResponse<T> = await fetcher({ cursor, direction, limit: LIMIT });
				if (direction === 'forward') {
					setItems((prev) => [...prev, ...res.items]);
					setHasNext(res.nextCursor !== null);
				} else {
					pendingPrependRef.current = res.items.length;
					setItems((prev) => [...res.items, ...prev]);
					setHasPrev(res.prevCursor !== null);
				}
			} finally {
				isFetchingRef.current = false;
			}
		},
		[items, hasNext, hasPrev, fetcher],
	);

	const handleVisibleRangeChange = useCallback(
		(range: DataGridVisibleRowRange) => {
			const { startIndex, endIndex } = range;
			if (startIndex <= PREFETCH_THRESHOLD && hasPrev) fetchMore('backward');
			if (endIndex >= items.length - 1 - PREFETCH_THRESHOLD && hasNext) fetchMore('forward');
		},
		[items.length, hasNext, hasPrev, fetchMore],
	);

	const grid = useDataGrid<T>({
		...settings,
		data: items,
		columns,
		onVisibleRowRangeChange: handleVisibleRangeChange,
		scrollContainerRef,
		renderRowDetail,
		injectExpandColumn,
	});

	if (isLoading) return <div className='p-4 text-gray-500'>Loading…</div>;
	if (error) return <div className='p-4 text-red-600'>Failed to load</div>;

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<T> grid={grid}>
				<div className='flex flex-wrap items-center gap-3 text-sm text-gray-700'>
					<DataGridGlobalFilter />
					<DataGridColumnVisibility />
					<span className='text-gray-500'>
						Window {items.length.toLocaleString()} / total {total.toLocaleString()}
					</span>
					<span className='text-gray-500'>
						hasPrev {String(hasPrev)} / hasNext {String(hasNext)}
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
