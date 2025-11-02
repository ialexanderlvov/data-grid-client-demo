import type { ColumnDef } from '@tanstack/react-table';

// All list endpoints in the mock API return the same shape per strategy
// (only the row type differs). We retype the orval-generated fetchers
// against these generic interfaces so one set of strategy components can
// drive every entity.

export type OffsetResponse<T> = {
	items: T[];
	total: number;
	page: number;
	pageSize: number;
	pageCount: number;
};

export type CursorResponse<T> = {
	items: T[];
	nextCursor: string | null;
	prevCursor: string | null;
	total: number;
};

export type AllResponse<T> = {
	items: T[];
	total: number;
};

export type InfiniteResponse<T> = {
	items: T[];
	nextOffset: number | null;
	total: number;
};

export type OffsetFetcher<T> = (
	params: { page?: number; pageSize?: number },
	options?: unknown,
	signal?: AbortSignal,
) => Promise<OffsetResponse<T>>;

export type CursorFetcher<T> = (
	params: { cursor?: string; limit?: number; direction?: 'forward' | 'backward' },
	options?: unknown,
	signal?: AbortSignal,
) => Promise<CursorResponse<T>>;

export type AllFetcher<T> = (params?: unknown, options?: unknown, signal?: AbortSignal) => Promise<AllResponse<T>>;

export type InfiniteFetcher<T> = (
	params: { offset?: number; limit?: number },
	options?: unknown,
	signal?: AbortSignal,
) => Promise<InfiniteResponse<T>>;

export type QueryKeyFn = (...args: never[]) => readonly unknown[];

export type EntityConfig<T = unknown> = {
	/** URL slug + key into the registry. */
	key: string;
	/** Human label for the nav. */
	label: string;
	/** Suggested fixed row height (px) — drives virtualization estimate. */
	rowHeight?: number;
	/** Column defs — picked by the entity author from the orval-generated row type. */
	columns: ColumnDef<T>[];
	offset: { fetcher: OffsetFetcher<T>; queryKey: QueryKeyFn };
	cursor: { fetcher: CursorFetcher<T>; queryKey: QueryKeyFn };
	all: { fetcher: AllFetcher<T>; queryKey: QueryKeyFn };
	infinite: { fetcher: InfiniteFetcher<T>; queryKey: QueryKeyFn };
};

export type StrategyKey = 'offset' | 'cursor' | 'all' | 'infinite';

/** Iteration order for the four strategies — single source for the nav
 *  drawer, the dynamic route guard, and the per-page-defaults rotation. */
export const STRATEGIES: ReadonlyArray<StrategyKey> = ['offset', 'cursor', 'all', 'infinite'];

export const STRATEGY_LABELS: Record<StrategyKey, string> = {
	offset: 'Offset',
	cursor: 'Cursor',
	all: 'All at once',
	infinite: 'Infinite scroll',
};
