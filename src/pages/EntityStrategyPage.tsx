import { useParams } from 'react-router';

import { ENTITY_BY_KEY } from './entities/registry';
import { STRATEGIES as STRATEGY_LIST, type StrategyKey } from './entities/types';
import { OffsetStrategy } from './strategies/OffsetStrategy';
import { CursorStrategy } from './strategies/CursorStrategy';
import { AllStrategy } from './strategies/AllStrategy';
import { InfiniteStrategy } from './strategies/InfiniteStrategy';

const STRATEGIES: ReadonlySet<StrategyKey> = new Set(STRATEGY_LIST);

// Single route handling all `/data/:entity/:strategy` combos. Looks up the
// entity config + strategy key, then renders the matching strategy component
// with the entity's columns + fetchers.
export const EntityStrategyPage = () => {
	const { entity, strategy } = useParams<{ entity: string; strategy: string }>();
	const config = entity ? ENTITY_BY_KEY[entity] : undefined;

	if (!config) {
		return <div className='p-4 text-red-600'>Unknown entity: {entity ?? '(none)'}</div>;
	}
	if (!strategy || !STRATEGIES.has(strategy as StrategyKey)) {
		return <div className='p-4 text-red-600'>Unknown strategy: {strategy ?? '(none)'}</div>;
	}

	const strat = strategy as StrategyKey;
	switch (strat) {
		case 'offset':
			return (
				<OffsetStrategy columns={config.columns} fetcher={config.offset.fetcher} queryKey={config.offset.queryKey} />
			);
		case 'cursor':
			return (
				<CursorStrategy columns={config.columns} fetcher={config.cursor.fetcher} queryKey={config.cursor.queryKey} />
			);
		case 'all':
			return <AllStrategy columns={config.columns} fetcher={config.all.fetcher} queryKey={config.all.queryKey} />;
		case 'infinite':
			return (
				<InfiniteStrategy
					columns={config.columns}
					fetcher={config.infinite.fetcher}
					queryKey={config.infinite.queryKey}
				/>
			);
	}
};
