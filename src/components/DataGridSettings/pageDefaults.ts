import { DEMOS } from '../../pages/demos/demoRegistry';
import { ENTITIES } from '../../pages/entities/registry';
import { STRATEGIES, type StrategyKey } from '../../pages/entities/types';

import type { DataGridSettings, FitToWidthMode } from './DataGridSettingsContext';

// Per-route default settings. Looked up by `useLocation().pathname`
// in `<App/>` and forwarded to the matching
// `<DataGridSettingsProvider/>`. Keys are pathnames; values are
// applied on top of `DEFAULT_SETTINGS` whenever the page has no
// localStorage entry (or the user clicks Reset). LocalStorage
// edits always win — the entries here are just the *initial* state
// for a fresh visit.

// Hand-crafted defaults for the original focused-demo pages.
// These predate the dynamic `/data/:entity/:strategy` route and
// each one showcases a specific scenario.
const CUSTOM_DEMOS: Record<string, Partial<DataGridSettings>> = {
	'/': {
		fitToWidth: true,
		enableColumnResizing: true,
		enableHiding: true,
		enableColumnDragDrop: true,
		enableSorting: true,
		enableRowSelection: true,
		enableFilters: true,
	},
	'/employees': {
		fitToWidth: true,
		enableColumnResizing: true,
		enableHiding: true,
		enableColumnDragDrop: true,
		enableSorting: true,
		enableRowSelection: true,
		enableFilters: true,
		enableEditing: true,
		enableKeyboardNavigation: true,
	},
	'/transactions': { enableRowVirtualization: true, estimateRowHeight: 36, reachBottomThreshold: 400 },
	'/transactions-random': { enableRowVirtualization: true, estimateRowHeight: 36 },
	'/transactions-random-without-skeleton': { enableRowVirtualization: true, estimateRowHeight: 36 },
	'/transactions-dynamic': { enableRowVirtualization: true, enableDynamicRowHeights: true, estimateRowHeight: 80 },
	'/transactions-all': { enableRowVirtualization: true, estimateRowHeight: 36 },
	'/transactions-cursor': { enableRowVirtualization: true, estimateRowHeight: 36 },
	'/transactions-server-sort': {
		enableSorting: true,
		enableColumnResizing: true,
		enableHiding: true,
		enableFilters: true,
		enableRowVirtualization: true,
		estimateRowHeight: 36,
	},
	'/transactions-client-filter': {
		enableSorting: true,
		enableColumnResizing: true,
		enableHiding: true,
		enableFilters: true,
		enableRowVirtualization: true,
		estimateRowHeight: 36,
	},
};

// Eight boolean-feature presets. One preset is picked per page,
// rotated so adjacent strategies on the same entity look visibly
// different from each other.
const FEATURE_PRESETS: ReadonlyArray<Partial<DataGridSettings>> = [
	// 0 — minimalist: sort + visibility
	{ enableSorting: true, enableHiding: true },
	// 1 — pinning + resize + sort
	{
		enableColumnPinning: true,
		enableColumnResizing: true,
		enableHiding: true,
		enableSorting: true,
	},
	// 2 — full-featured (everything on + fit-to-width)
	{
		fitToWidth: true,
		enableColumnResizing: true,
		enableHiding: true,
		enableColumnPinning: true,
		enableColumnDragDrop: true,
		enableSorting: true,
		enableRowSelection: true,
		enableFilters: true,
	},
	// 3 — selection + filters, no rearrange
	{
		enableHiding: true,
		enableSorting: true,
		enableRowSelection: true,
		enableFilters: true,
	},
	// 4 — drag-and-drop heavy
	{
		enableColumnResizing: true,
		enableColumnPinning: true,
		enableColumnDragDrop: true,
		enableHiding: true,
		enableSorting: true,
	},
	// 5 — fit-to-width with equal-split (mode varies per page via MODES below)
	{
		fitToWidth: true,
		enableColumnResizing: true,
		enableSorting: true,
		enableFilters: true,
	},
	// 6 — pure read-only with filters
	{
		enableSorting: true,
		enableFilters: true,
		enableHiding: true,
	},
	// 7 — selection + DnD, no filters
	{
		enableColumnResizing: true,
		enableColumnDragDrop: true,
		enableHiding: true,
		enableSorting: true,
		enableRowSelection: true,
	},
] as const;

// Numeric / mode dimensions used for additional variation across
// pages. Eight row-heights are enough to make the
// (preset × rowHeight) tuple unique across all 64 pages —
// `pageIndex` is mapped bijectively to `(i, j)` where `i` picks the
// feature preset and `j` picks the row height, so no two pages
// share the same pair.
const ROW_HEIGHTS = [32, 36, 40, 44, 48, 56, 64, 72] as const;
const OVERSCANS = [2, 4, 6, 8, 10, 12] as const;
const THRESHOLDS = [100, 200, 300, 400, 500, 600] as const;
const FIT_MODES: ReadonlyArray<FitToWidthMode> = ['scale', 'reset', 'equal'];

// Strategy chooses the virtualization default. Linear / windowed
// strategies need virtualization on (otherwise the "all" strategy
// renders 10k DOM rows). Offset stays paginated, so virtualization
// is off by default there.
const STRATEGY_DEFAULTS: Record<StrategyKey, Partial<DataGridSettings>> = {
	offset: { enableRowVirtualization: false },
	cursor: { enableRowVirtualization: true },
	all: { enableRowVirtualization: true },
	infinite: { enableRowVirtualization: true },
};

// Build the 64 per-route presets at module load. `pageIndex` is
// the global page number (0..63); we split it into `(i, j)` so
// every page gets a guaranteed-unique `(preset, rowHeight)` pair.
// Overscan / threshold / fit-to-width-mode add extra visual
// variation but aren't required for uniqueness.
const DATA_PRESETS: Map<string, Partial<DataGridSettings>> = (() => {
	const out = new Map<string, Partial<DataGridSettings>>();
	ENTITIES.forEach((entity, entityIndex) => {
		STRATEGIES.forEach((strategy, strategyIndex) => {
			const pageIndex = entityIndex * STRATEGIES.length + strategyIndex; // 0..63
			const presetIndex = pageIndex % FEATURE_PRESETS.length; // i
			const rowHeightIndex = Math.floor(pageIndex / FEATURE_PRESETS.length); // j — 0..7 because 64 / 8 = 8
			const preset = FEATURE_PRESETS[presetIndex];

			const merged: Partial<DataGridSettings> = {
				...STRATEGY_DEFAULTS[strategy],
				...preset,
				estimateRowHeight: ROW_HEIGHTS[rowHeightIndex],
				rowOverscan: OVERSCANS[pageIndex % OVERSCANS.length],
				reachBottomThreshold: THRESHOLDS[(pageIndex * 3) % THRESHOLDS.length],
			};

			// `fitToWidthMode` only matters when fit-to-width is on; rotate it
			// across the three modes for visual variety on those pages.
			if (preset.fitToWidth) {
				merged.fitToWidthMode = FIT_MODES[pageIndex % FIT_MODES.length];
			}

			out.set(`/data/${entity.key}/${strategy}`, merged);
		});
	});
	return out;
})();

// Feature-combo demos contribute their settings through the demo
// registry — keeps the per-demo config and the page defaults in
// a single place.
const DEMO_DEFAULTS: Map<string, Partial<DataGridSettings>> = new Map(
	DEMOS.map((d) => [`/demos/${d.key}`, d.settings]),
);

export const getPageDefaults = (pathname: string): Partial<DataGridSettings> =>
	CUSTOM_DEMOS[pathname] ?? DEMO_DEFAULTS.get(pathname) ?? DATA_PRESETS.get(pathname) ?? {};
