import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { ChevronDown, ChevronRight, Menu, Search, Sparkles, X } from 'lucide-react';

import { DataGridSettingsPanel } from './components/DataGridSettings/DataGridSettingsPanel';
import { DataGridSettingsProvider } from './components/DataGridSettings/DataGridSettingsProvider';
import { getPageDefaults } from './components/DataGridSettings/pageDefaults';
import { DEMOS } from './pages/demos/demoRegistry';
import { ENTITIES } from './pages/entities/registry';
import { STRATEGIES, STRATEGY_LABELS } from './pages/entities/types';
import { cn } from './utils/cn';

// Hand-picked focused demos that predate the dynamic
// `/data/:entity/:strategy` route. Each one isolates a *specific* scenario
// (URL sync, dynamic heights, fit-to-width with kitchen sink, etc); the
// descriptions are surfaced in the nav drawer so the focus is obvious
// without clicking through.
type FocusedDemo = { to: string; label: string; description: string; tags: ReadonlyArray<string> };

const FOCUSED_DEMOS: ReadonlyArray<FocusedDemo> = [
	{
		to: '/employees',
		label: 'Employees (kitchen sink)',
		description: 'Every feature on — sort + filter + selection + pinning + DnD + visibility + fit-to-width.',
		tags: ['all-features'],
	},
	{
		to: '/transactions',
		label: 'Transactions (infinite scroll)',
		description: 'Linear infinite scroll driven by reach-bottom callback.',
		tags: ['infinite', 'virtualized'],
	},
	{
		to: '/transactions-random',
		label: 'Random access',
		description: 'Jump to any row — page fetches on viewport hit, skeleton placeholders fill the gap.',
		tags: ['random-access', 'skeleton'],
	},
	{
		to: '/transactions-random-without-skeleton',
		label: 'Random (no skeleton)',
		description: 'Random-access pattern without placeholder rows — empty slots until data lands.',
		tags: ['random-access'],
	},
	{
		to: '/transactions-dynamic',
		label: 'Dynamic heights',
		description: 'Each row measured by the virtualizer — variable cell heights stay aligned.',
		tags: ['dynamic-heights', 'virtualized'],
	},
	{
		to: '/transactions-all',
		label: 'All at once',
		description: 'Whole dataset fetched in one request — TanStack handles everything client-side.',
		tags: ['all', 'virtualized'],
	},
	{
		to: '/transactions-cursor',
		label: 'Cursor + URL',
		description: 'Bidirectional cursor pagination with URL sync — reload lands on the same window.',
		tags: ['cursor', 'url-sync'],
	},
	{
		to: '/transactions-client-filter',
		label: 'Client filter',
		description: 'Full dataset in memory — filters / sorts run locally, zero network round-trips.',
		tags: ['client-filter', 'all'],
	},
	{
		to: '/transactions-server-sort',
		label: 'Server sort + filter',
		description: 'Controlled state + manual sort/filter — query serialized into `?sort=` / `?filter[col]=`.',
		tags: ['server-side', 'sort', 'filter'],
	},
];

const matches = (haystack: string, needle: string) => haystack.toLowerCase().includes(needle);

export default function App() {
	const [isOpen, setIsOpen] = useState(false);
	const [settingsTarget, setSettingsTarget] = useState<HTMLDivElement | null>(null);
	const [search, setSearch] = useState('');
	const [expanded, setExpanded] = useState<Set<string>>(new Set());
	const [focusedOpen, setFocusedOpen] = useState(true);
	const [combosOpen, setCombosOpen] = useState(true);
	const location = useLocation();
	const pageKey = location.pathname;

	useEffect(() => {
		if (!isOpen) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setIsOpen(false);
		};
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	}, [isOpen]);

	// Entity key from the current URL, derived synchronously so the drawer
	// always shows the active strategy expanded without needing an effect
	// to mirror it into state.
	const currentEntityKey = useMemo(() => {
		const match = pageKey.match(/^\/data\/([^/]+)\//);
		return match ? match[1]! : null;
	}, [pageKey]);

	const toggleEntity = (key: string) => {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(key)) next.delete(key);
			else next.add(key);
			return next;
		});
	};

	const normalizedSearch = search.trim().toLowerCase();

	// Filter all three sections by the search term. When searching, force-
	// expand any matched entity so its strategies are immediately reachable.
	const { entityMatches, focusedMatches, comboMatches, searchedExpanded } = useMemo(() => {
		if (!normalizedSearch) {
			return {
				entityMatches: ENTITIES,
				focusedMatches: FOCUSED_DEMOS,
				comboMatches: DEMOS,
				searchedExpanded: null as Set<string> | null,
			};
		}
		const ents = ENTITIES.filter((e) => matches(e.label, normalizedSearch) || matches(e.key, normalizedSearch));
		const focused = FOCUSED_DEMOS.filter(
			(d) =>
				matches(d.label, normalizedSearch) ||
				matches(d.to, normalizedSearch) ||
				matches(d.description, normalizedSearch) ||
				d.tags.some((t) => matches(t, normalizedSearch)),
		);
		const combos = DEMOS.filter(
			(d) =>
				matches(d.label, normalizedSearch) ||
				matches(d.key, normalizedSearch) ||
				matches(d.description, normalizedSearch) ||
				d.tags.some((t) => matches(t, normalizedSearch)),
		);
		return {
			entityMatches: ents,
			focusedMatches: focused,
			comboMatches: combos,
			searchedExpanded: new Set(ents.map((e) => e.key)),
		};
	}, [normalizedSearch]);

	const isEntityOpen = (key: string) =>
		searchedExpanded ? searchedExpanded.has(key) : expanded.has(key) || currentEntityKey === key;

	const renderDemoCard = (to: string, label: string, description: string, tags: ReadonlyArray<string>) => (
		<NavLink
			key={to}
			to={to}
			onClick={() => setIsOpen(false)}
			className={({ isActive }) =>
				cn(
					'block rounded border px-3 py-2 text-left transition-colors',
					isActive
						? 'border-gray-900 bg-gray-900 text-white'
						: 'border-transparent text-gray-800 hover:border-gray-200 hover:bg-gray-50',
				)
			}
		>
			{({ isActive }) => (
				<>
					<div className='text-sm font-semibold'>{label}</div>
					<div className={cn('mt-0.5 text-xs leading-snug', isActive ? 'text-gray-200' : 'text-gray-500')}>
						{description}
					</div>
					{tags.length > 0 && (
						<div className='mt-1.5 flex flex-wrap gap-1'>
							{tags.map((tag) => (
								<span
									key={tag}
									className={cn(
										'rounded border px-1.5 py-0.5 text-[10px] font-medium',
										isActive ? 'border-gray-600 bg-gray-800 text-gray-100' : 'border-gray-200 bg-white text-gray-600',
									)}
								>
									{tag}
								</span>
							))}
						</div>
					)}
				</>
			)}
		</NavLink>
	);

	return (
		<div className='flex h-screen flex-col'>
			<header className='flex items-center gap-2 border-b px-4 py-2'>
				<button
					type='button'
					onClick={() => setIsOpen((v) => !v)}
					aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
					aria-expanded={isOpen}
					className='inline-flex size-9 items-center justify-center rounded text-gray-700 hover:bg-gray-100'
				>
					{isOpen ? <X className='size-5' /> : <Menu className='size-5' />}
				</button>
				<span className='text-sm text-gray-500'>{pageKey}</span>
				<div ref={setSettingsTarget} className='ml-auto' />
			</header>
			{isOpen && (
				<div className='fixed inset-0 z-50 bg-black/30' onClick={() => setIsOpen(false)} role='presentation'>
					<nav
						aria-label='Primary'
						onClick={(e) => e.stopPropagation()}
						className='absolute top-0 left-0 flex h-full w-96 flex-col border-r border-gray-200 bg-white shadow-lg'
					>
						<div className='border-b border-gray-200 p-3'>
							<div className='relative'>
								<Search aria-hidden className='pointer-events-none absolute top-2.5 left-2 size-4 text-gray-400' />
								<input
									type='search'
									value={search}
									onChange={(e) => setSearch(e.target.value)}
									placeholder='Filter pages, tags, descriptions…'
									className='w-full rounded border border-gray-300 py-1.5 pr-7 pl-7 text-sm focus:border-gray-900 focus:outline-none'
									autoFocus
								/>
								{search && (
									<button
										type='button'
										onClick={() => setSearch('')}
										aria-label='Clear filter'
										className='absolute top-2 right-1 inline-flex size-5 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700'
									>
										<X className='size-3.5' />
									</button>
								)}
							</div>
						</div>

						<div className='min-h-0 flex-1 overflow-y-auto p-2'>
							{/* Entities — 16 × 4 = 64 dynamic routes. Each entity is a
							    collapsible row exposing its 4 strategies. */}
							{entityMatches.length > 0 && (
								<section className='mb-4'>
									<div className='mb-1 px-1 text-xs font-semibold tracking-wide text-gray-500 uppercase'>
										Entities · {entityMatches.length} × {STRATEGIES.length}
									</div>
									{entityMatches.map((entity) => {
										const open = isEntityOpen(entity.key);
										return (
											<div key={entity.key} className='mb-0.5'>
												<button
													type='button'
													onClick={() => toggleEntity(entity.key)}
													className='flex w-full items-center gap-1 rounded px-2 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100'
												>
													{open ? <ChevronDown className='size-4' /> : <ChevronRight className='size-4' />}
													<span className='font-medium'>{entity.label}</span>
													<span className='ml-auto text-xs text-gray-400'>{entity.key}</span>
												</button>
												{open && (
													<div className='ml-5 flex flex-wrap gap-1 py-1'>
														{STRATEGIES.map((strategy) => (
															<NavLink
																key={strategy}
																to={`/data/${entity.key}/${strategy}`}
																onClick={() => setIsOpen(false)}
																className={({ isActive }) =>
																	cn(
																		'rounded border px-2 py-0.5 text-xs transition-colors',
																		isActive
																			? 'border-gray-900 bg-gray-900 text-white'
																			: 'border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50',
																	)
																}
															>
																{STRATEGY_LABELS[strategy]}
															</NavLink>
														))}
													</div>
												)}
											</div>
										);
									})}
								</section>
							)}

							{/* Custom focused demos — one-of-a-kind scenarios. */}
							{focusedMatches.length > 0 && (
								<section className='mb-4'>
									<button
										type='button'
										onClick={() => setFocusedOpen((v) => !v)}
										className='mb-1.5 flex w-full items-center gap-1 px-1 text-xs font-semibold tracking-wide text-gray-500 uppercase hover:text-gray-900'
									>
										{focusedOpen ? <ChevronDown className='size-3.5' /> : <ChevronRight className='size-3.5' />}
										Focused scenarios · {focusedMatches.length}
									</button>
									{focusedOpen && (
										<div className='flex flex-col gap-1'>
											{focusedMatches.map((d) => renderDemoCard(d.to, d.label, d.description, d.tags))}
										</div>
									)}
								</section>
							)}

							{/* Feature combinations — 11 demos each isolating a different
							    feature mix. Settings live on the demo registry. */}
							{comboMatches.length > 0 && (
								<section>
									<button
										type='button'
										onClick={() => setCombosOpen((v) => !v)}
										className='mb-1.5 flex w-full items-center gap-1 px-1 text-xs font-semibold tracking-wide text-gray-500 uppercase hover:text-gray-900'
									>
										{combosOpen ? <ChevronDown className='size-3.5' /> : <ChevronRight className='size-3.5' />}
										<Sparkles aria-hidden className='size-3.5 text-amber-500' />
										Feature combinations · {comboMatches.length}
									</button>
									{combosOpen && (
										<div className='flex flex-col gap-1'>
											{comboMatches.map((d) => renderDemoCard(`/demos/${d.key}`, d.label, d.description, d.tags))}
										</div>
									)}
								</section>
							)}

							{entityMatches.length === 0 && focusedMatches.length === 0 && comboMatches.length === 0 && (
								<div className='px-2 py-4 text-center text-sm text-gray-500'>No matches</div>
							)}
						</div>
					</nav>
				</div>
			)}
			<main className='min-h-0 flex-1'>
				{/* `key` forces a fresh provider instance per route — useState
				    re-initialises from localStorage for the new page. */}
				<DataGridSettingsProvider key={pageKey} pageKey={pageKey} defaults={getPageDefaults(pageKey)}>
					<DataGridSettingsPanel target={settingsTarget} />
					<Outlet />
				</DataGridSettingsProvider>
			</main>
		</div>
	);
}
