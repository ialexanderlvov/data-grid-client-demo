import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { type ColumnDef } from '@tanstack/react-table';

import { getApiTransactionsCursor } from '../api/generated/transactions/transactions';
import type { GetApiTransactionsCursor200 } from '../api/generated/model/getApiTransactionsCursor200';
import type { Transactions } from '../api/generated/model/transactions';

import { DataGrid } from '../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../components/DataGrid/DataGridBody/DataGridBody';
import { useDataGridSettingsRequired } from '../components/DataGridSettings/DataGridSettingsContext';
import type { DataGridVisibleRowRange } from '../components/DataGrid/DataGrid/DataGrid.props';

const PAGE_SIZE = 50;
const ROW_HEIGHT = 36;
const PREFETCH_THRESHOLD = 5;
const URL_UPDATE_DELAY = 200;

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

const fetchPage = (cursor: string | null, direction: 'forward' | 'backward') =>
	getApiTransactionsCursor({ cursor: cursor ?? undefined, direction, limit: PAGE_SIZE });

export const TransactionsCursorPage = () => {
	const { settings } = useDataGridSettingsRequired();
	const [searchParams, setSearchParams] = useSearchParams();
	const scrollContainerRef = useRef<HTMLDivElement | null>(null);

	const [items, setItems] = useState<Transactions[]>([]);
	const [hasNext, setHasNext] = useState(true);
	const [hasPrev, setHasPrev] = useState(false);
	const [total, setTotal] = useState(0);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<unknown>(null);

	// Initial cursor is read once on mount; later URL writes (driven by scrolling)
	// must not retrigger the initial fetch.
	const initialCursorRef = useRef(searchParams.get('cursor'));
	const isFetchingRef = useRef(false);

	// Backward fetches prepend items, which shifts every existing row down by N
	// in the virtual list. We capture N here and compensate scrollTop in a layout
	// effect so the user's visible content stays in place.
	const pendingPrependRef = useRef(0);
	useLayoutEffect(() => {
		const pending = pendingPrependRef.current;
		if (pending > 0 && scrollContainerRef.current) {
			scrollContainerRef.current.scrollTop += pending * ROW_HEIGHT;
		}
		pendingPrependRef.current = 0;
	}, [items]);

	// Initial fetch — runs once. If a URL cursor exists, load a window around it
	// (items before and after) so the user can scroll both directions immediately.
	useEffect(() => {
		const cursor = initialCursorRef.current;
		let cancelled = false;

		const init = async () => {
			try {
				setIsLoading(true);
				if (cursor) {
					const [backward, forward] = await Promise.all([fetchPage(cursor, 'backward'), fetchPage(cursor, 'forward')]);
					if (cancelled) return;
					setItems([...backward.items, ...forward.items]);
					setHasNext(forward.nextCursor !== null);
					setHasPrev(backward.prevCursor !== null);
					setTotal(forward.total);
				} else {
					const forward = await fetchPage(null, 'forward');
					if (cancelled) return;
					setItems(forward.items);
					setHasNext(forward.nextCursor !== null);
					setHasPrev(false);
					setTotal(forward.total);
				}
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
	}, []);

	const fetchMore = useCallback(
		async (direction: 'forward' | 'backward') => {
			if (isFetchingRef.current) return;
			if (direction === 'forward' && !hasNext) return;
			if (direction === 'backward' && !hasPrev) return;

			isFetchingRef.current = true;
			try {
				const cursor = direction === 'forward' ? items[items.length - 1]?.id : items[0]?.id;
				if (!cursor) return;
				const result: GetApiTransactionsCursor200 = await fetchPage(cursor, direction);
				if (direction === 'forward') {
					setItems((prev) => [...prev, ...result.items]);
					setHasNext(result.nextCursor !== null);
				} else {
					pendingPrependRef.current = result.items.length;
					setItems((prev) => [...result.items, ...prev]);
					setHasPrev(result.prevCursor !== null);
				}
			} finally {
				isFetchingRef.current = false;
			}
		},
		[items, hasNext, hasPrev],
	);

	// Drive scroll-edge fetches + URL sync from the visible-range callback.
	const urlUpdateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	useEffect(() => {
		return () => {
			if (urlUpdateTimerRef.current) clearTimeout(urlUpdateTimerRef.current);
		};
	}, []);

	const handleVisibleRangeChange = useCallback(
		(range: DataGridVisibleRowRange) => {
			const { startIndex, endIndex } = range;

			if (startIndex <= PREFETCH_THRESHOLD && hasPrev) {
				fetchMore('backward');
			}
			if (endIndex >= items.length - 1 - PREFETCH_THRESHOLD && hasNext) {
				fetchMore('forward');
			}

			// URL cursor = id of the item just BEFORE the first visible row. On
			// reload, forward-fetching from that cursor returns items starting at
			// our current top, so the user lands on the same view.
			const anchor = startIndex > 0 ? (items[startIndex - 1]?.id ?? null) : null;
			const current = searchParams.get('cursor');
			if ((anchor ?? '') !== (current ?? '')) {
				if (urlUpdateTimerRef.current) clearTimeout(urlUpdateTimerRef.current);
				urlUpdateTimerRef.current = setTimeout(() => {
					const next = new URLSearchParams(searchParams);
					if (anchor) next.set('cursor', anchor);
					else next.delete('cursor');
					setSearchParams(next, { replace: true });
				}, URL_UPDATE_DELAY);
			}
		},
		[items, hasNext, hasPrev, fetchMore, searchParams, setSearchParams],
	);

	const grid = useDataGrid<Transactions>({
		...settings,
		data: items,
		columns,
		enableRowVirtualization: true,
		estimateRowHeight: ROW_HEIGHT,
		onVisibleRowRangeChange: handleVisibleRangeChange,
		scrollContainerRef,
	});

	if (isLoading) return <div className='p-4 text-gray-500'>Loading transactions…</div>;
	if (error) return <div className='p-4 text-red-600'>Failed to load transactions</div>;

	const urlCursor = searchParams.get('cursor');
	const firstId = items[0]?.id;
	const lastId = items[items.length - 1]?.id;

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<div className='flex flex-wrap items-center gap-4 text-sm text-gray-700'>
				<span className='text-gray-500'>
					Loaded {items.length.toLocaleString()} / Total {total.toLocaleString()}
				</span>
				<span className='text-gray-500'>
					Window: {firstId ?? '—'} … {lastId ?? '—'}
				</span>
				<span className='text-gray-500'>URL cursor: {urlCursor ?? '(start)'}</span>
				<span className='text-gray-500'>
					hasPrev: {String(hasPrev)} / hasNext: {String(hasNext)}
				</span>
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
