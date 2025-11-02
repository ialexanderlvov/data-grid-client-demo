import { useParams } from 'react-router';

import { ENTITY_BY_KEY } from '../entities/registry';
import { OffsetStrategy } from '../strategies/OffsetStrategy';
import { CursorStrategy } from '../strategies/CursorStrategy';
import { AllStrategy } from '../strategies/AllStrategy';
import { InfiniteStrategy } from '../strategies/InfiniteStrategy';

import { DEMO_BY_KEY, type DemoConfig } from './demoRegistry';

// Amber banner above the grid showing the demo's label / description /
// feature tags. Shared between the entity-strategy branch and the
// custom-render branch so both look identical from the user's perspective.
const DemoBanner = ({ demo }: { demo: DemoConfig }) => (
	<div className='flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm'>
		<span className='font-semibold text-amber-900'>{demo.label}</span>
		<span className='text-amber-800'>{demo.description}</span>
		<span className='ml-auto flex flex-wrap gap-1'>
			{demo.tags.map((tag) => (
				<span
					key={tag}
					className='rounded border border-amber-300 bg-white px-1.5 py-0.5 text-xs font-medium text-amber-700'
				>
					{tag}
				</span>
			))}
		</span>
	</div>
);

// Single route handling all `/demos/:demoKey` URLs. Pulls the demo config
// from the registry, looks up the entity, and dispatches to the right
// strategy component below a header banner describing the demo's focus.
export const CustomDemoPage = () => {
	const { demoKey } = useParams<{ demoKey: string }>();
	const demo = demoKey ? DEMO_BY_KEY[demoKey] : undefined;
	if (!demo) {
		return <div className='p-4 text-red-600'>Unknown demo: {demoKey ?? '(none)'}</div>;
	}
	// Custom-render demos bring their own data + grid setup (e.g. synthetic
	// trees that don't fit the entity registry) — skip entity lookup and
	// strategy dispatch entirely.
	if (demo.render) {
		return (
			<div className='flex h-full flex-col'>
				<DemoBanner demo={demo} />
				<div className='min-h-0 flex-1'>{demo.render()}</div>
			</div>
		);
	}
	const entity = ENTITY_BY_KEY[demo.entity];
	if (!entity) {
		return <div className='p-4 text-red-600'>Unknown entity: {demo.entity}</div>;
	}

	const strategyEl = (() => {
		const detail = demo.renderRowDetail;
		const inject = demo.injectExpandColumn;
		// Per-demo column override: lets demos wrap a specific cell (e.g.
		// inject the inline `<RowExpandToggle />`) without forking the
		// entity's column list.
		const columns = demo.transformColumns ? demo.transformColumns(entity.columns) : entity.columns;
		switch (demo.strategy) {
			case 'offset':
				return (
					<OffsetStrategy
						columns={columns}
						fetcher={entity.offset.fetcher}
						queryKey={entity.offset.queryKey}
						renderRowDetail={detail}
						injectExpandColumn={inject}
					/>
				);
			case 'cursor':
				return (
					<CursorStrategy
						columns={columns}
						fetcher={entity.cursor.fetcher}
						queryKey={entity.cursor.queryKey}
						renderRowDetail={detail}
						injectExpandColumn={inject}
					/>
				);
			case 'all':
				return (
					<AllStrategy
						columns={columns}
						fetcher={entity.all.fetcher}
						queryKey={entity.all.queryKey}
						renderRowDetail={detail}
						injectExpandColumn={inject}
					/>
				);
			case 'infinite':
				return (
					<InfiniteStrategy
						columns={columns}
						fetcher={entity.infinite.fetcher}
						queryKey={entity.infinite.queryKey}
						renderRowDetail={detail}
						injectExpandColumn={inject}
					/>
				);
		}
	})();

	return (
		<div className='flex h-full flex-col'>
			<DemoBanner demo={demo} />
			<div className='min-h-0 flex-1'>{strategyEl}</div>
		</div>
	);
};
