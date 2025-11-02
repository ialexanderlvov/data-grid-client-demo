import type { ColumnDef } from '@tanstack/react-table';

import type { AllFetcher, CursorFetcher, EntityConfig, InfiniteFetcher, OffsetFetcher, QueryKeyFn } from './types';

type RawEndpoint = { fetcher: unknown; queryKey: unknown };

// Each orval-generated fetcher is typed against an entity-specific 200-
// response (e.g. `GetApiEmployees200`). We retype them through this helper
// so consumers don't have to repeat the casts in every config file.
export const makeEntityConfig = <T>(args: {
	key: string;
	label: string;
	rowHeight?: number;
	columns: ColumnDef<T>[];
	offset: RawEndpoint;
	cursor: RawEndpoint;
	all: RawEndpoint;
	infinite: RawEndpoint;
}): EntityConfig<T> => ({
	key: args.key,
	label: args.label,
	rowHeight: args.rowHeight,
	columns: args.columns,
	offset: { fetcher: args.offset.fetcher as OffsetFetcher<T>, queryKey: args.offset.queryKey as QueryKeyFn },
	cursor: { fetcher: args.cursor.fetcher as CursorFetcher<T>, queryKey: args.cursor.queryKey as QueryKeyFn },
	all: { fetcher: args.all.fetcher as AllFetcher<T>, queryKey: args.all.queryKey as QueryKeyFn },
	infinite: {
		fetcher: args.infinite.fetcher as InfiniteFetcher<T>,
		queryKey: args.infinite.queryKey as QueryKeyFn,
	},
});
