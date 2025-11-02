import type { ReactNode } from 'react';
import type { ColumnDef, Row } from '@tanstack/react-table';

import type { DataGridSettings } from '../../components/DataGridSettings/DataGridSettingsContext';
import type { StrategyKey } from '../entities/types';

import { TreeRowsDemo } from './custom/TreeRowsDemo';
import { renderEmployeeDetail } from './detailRenderers/renderEmployeeDetail';
import { renderTransactionDetail } from './detailRenderers/renderTransactionDetail';
import { fullNameWithExpandToggle } from './columnTransforms/fullNameWithExpandToggle';
import { transactionsWithAggregations } from './columnTransforms/transactionsWithAggregations';
import { transactionsGroupAndExpand } from './columnTransforms/transactionsGroupAndExpand';

// 11 "feature-combination" demos that each highlight a specific subset of
// DataGrid features over a meaningful entity. Each demo gets its own URL
// (`/demos/:key`), its own page-defaults entry (via this registry → see
// `pageDefaults.ts`), and a card in the navigation drawer.
export type DemoConfig = {
	key: string;
	label: string;
	/** One-line summary of what the demo highlights — shown in the nav card
	 *  and as a banner above the grid. */
	description: string;
	/** Short feature tags — rendered as chips in the nav and the banner. */
	tags: ReadonlyArray<string>;
	/** Which entity from the entity registry drives the data. */
	entity: string;
	/** Which strategy component (Offset / Cursor / All / Infinite) renders it. */
	strategy: StrategyKey;
	/** Settings preset baked into `pageDefaults`. LocalStorage edits still win. */
	settings: Partial<DataGridSettings>;
	/**
	 * Optional row-detail renderer for `enableExpanding` demos. Forwarded
	 * through `CustomDemoPage` → strategy → `<DataGrid renderRowDetail />`.
	 * Demos that don't expand can omit it.
	 */
	renderRowDetail?: (row: Row<unknown>) => ReactNode;
	/**
	 * Opt out of the auto-injected expand-toggle column. Pass `false` when
	 * the demo wants to render the toggle inline inside one of the existing
	 * columns (use `transformColumns` to wrap a cell with `<RowExpandToggle />`).
	 */
	injectExpandColumn?: boolean;
	/**
	 * Optional column transformer — receives the entity's default columns and
	 * returns a modified array. Lets demos tweak specific column cells (e.g.
	 * inject an inline expand toggle into the name column) without forking
	 * the whole column list.
	 */
	transformColumns?: (columns: ColumnDef<unknown>[]) => ColumnDef<unknown>[];
	/**
	 * Escape hatch for demos that bring their own data shape (e.g. a
	 * synthetic tree). When set, `CustomDemoPage` ignores `entity` / `strategy`
	 * / `transformColumns` / `renderRowDetail` / `injectExpandColumn` and
	 * just renders this component below the banner. The demo's `settings`
	 * still wire into `pageDefaults` so the settings panel works.
	 */
	render?: () => ReactNode;
};

export const DEMOS: ReadonlyArray<DemoConfig> = [
	{
		key: 'read-only',
		label: 'Pure read-only',
		description: 'No sort, no filter, no rearrange — bare grid for raw data inspection.',
		tags: ['read-only', 'virtualized'],
		entity: 'vehicles',
		strategy: 'all',
		settings: { enableRowVirtualization: true, estimateRowHeight: 36 },
	},
	{
		key: 'sort-only',
		label: 'Sort only',
		description: 'Click headers to sort ascending / descending. Nothing else moves.',
		tags: ['sort'],
		entity: 'tasks',
		strategy: 'infinite',
		settings: { enableRowVirtualization: true, estimateRowHeight: 36, enableSorting: true },
	},
	{
		key: 'filter-focus',
		label: 'Filter-driven query',
		description: 'Global search + per-column popovers (text / range / select) on page-based data.',
		tags: ['filter', 'sort', 'visibility'],
		entity: 'subscriptions',
		strategy: 'offset',
		settings: {
			enableRowVirtualization: false,
			enableFilters: true,
			enableSorting: true,
			enableHiding: true,
		},
	},
	{
		key: 'pinning',
		label: 'Pinning showcase',
		description: 'Pin tracking / origin / destination columns. Horizontal scroll preserves sticky offsets.',
		tags: ['pinning', 'resize', 'sort'],
		entity: 'shipments',
		strategy: 'infinite',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 40,
			enableColumnPinning: true,
			enableColumnResizing: true,
			enableSorting: true,
		},
	},
	{
		key: 'column-dnd',
		label: 'Column drag-and-drop',
		description:
			'Drag headers by the grip handle to reorder. Body follows via CSS vars — zero React renders during drag.',
		tags: ['DnD', 'resize', 'sort'],
		entity: 'orders',
		strategy: 'infinite',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 40,
			enableColumnDragDrop: true,
			enableColumnResizing: true,
			enableSorting: true,
		},
	},
	{
		key: 'bulk-selection',
		label: 'Bulk selection workflow',
		description: 'Filter tasks → select rows → bulk update. Auto-injected checkbox column (pinned left, locked).',
		tags: ['selection', 'filter', 'sort'],
		entity: 'tasks',
		strategy: 'infinite',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 40,
			enableRowSelection: true,
			enableFilters: true,
			enableSorting: true,
			enableHiding: true,
		},
	},
	{
		key: 'spreadsheet',
		label: 'Spreadsheet (fit-equal)',
		description: 'All columns share viewport width equally. Resize redistributes with neighbour. Excel-like.',
		tags: ['fit-to-width', 'resize', 'sort', 'filter'],
		entity: 'wide',
		strategy: 'offset',
		settings: {
			enableRowVirtualization: false,
			fitToWidth: true,
			fitToWidthMode: 'equal',
			enableColumnResizing: true,
			enableSorting: true,
			enableFilters: true,
		},
	},
	{
		key: 'compact',
		label: 'Compact dense rows',
		description: '28px rows + virtualization — keeps 10k tickets scrollable. Minimal toolbar.',
		tags: ['compact', 'virtualized', 'sort', 'filter'],
		entity: 'tickets',
		strategy: 'all',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 28,
			enableSorting: true,
			enableFilters: true,
		},
	},
	{
		key: 'comfortable',
		label: 'Comfortable view',
		description: 'Roomy 56px rows for catalog browsing. Columns scale to viewport. Sort + filter live.',
		tags: ['spacious', 'fit-to-width', 'filter'],
		entity: 'listings',
		strategy: 'infinite',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 56,
			fitToWidth: true,
			fitToWidthMode: 'scale',
			enableSorting: true,
			enableFilters: true,
		},
	},
	{
		key: 'horizontal-scroll',
		label: 'Horizontal scroll (226 cols)',
		description: 'Mega-wide dataset. Pinning + DnD + resize all work over deep horizontal scroll.',
		tags: ['wide', 'pinning', 'DnD', 'resize'],
		entity: 'mega-wide',
		strategy: 'cursor',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 36,
			enableColumnPinning: true,
			enableColumnDragDrop: true,
			enableColumnResizing: true,
			enableSorting: true,
		},
	},
	{
		key: 'expandable-rows',
		label: 'Expandable rows (auto column)',
		description:
			'Default pattern — leftmost auto-injected expand column. Detail panel grows the row, virtualizer re-measures.',
		tags: ['expand', 'auto-column', 'variable-height'],
		entity: 'employees',
		strategy: 'all',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 40,
			enableExpanding: true,
			enableSorting: true,
		},
		renderRowDetail: renderEmployeeDetail,
	},
	{
		key: 'group-and-expand',
		label: 'Grouping + expandable rows',
		description:
			'Group by category (Layers icon in header), expand a group to see leaves, click chevron on a leaf to open its detail panel.',
		tags: ['group', 'expand', 'aggregation', 'detail-panel'],
		entity: 'transactions',
		strategy: 'all',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 36,
			enableGrouping: true,
			enableExpanding: true,
			enableSorting: true,
		},
		injectExpandColumn: false,
		transformColumns: transactionsGroupAndExpand,
		renderRowDetail: renderTransactionDetail,
	},
	{
		key: 'group-by-column',
		label: 'Row grouping (with aggregation)',
		description:
			'Click the Layers icon in any header to group by that column. Numeric columns roll up via sum aggregation (Σ).',
		tags: ['group', 'aggregation', 'sub-rows', 'sort'],
		entity: 'transactions',
		strategy: 'all',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 36,
			enableGrouping: true,
			enableSorting: true,
		},
		transformColumns: transactionsWithAggregations,
	},
	{
		key: 'tree-rows',
		label: 'Hierarchical sub-rows',
		description:
			'Tree expansion via `getSubRows` — TanStack flattens parent + children into one row list; the name cell indents by `row.depth`.',
		tags: ['expand', 'tree', 'depth-indent', 'sub-rows'],
		// Custom-render demo (bring-your-own data) — entity / strategy are
		// ignored when `render` is set, but kept here for the DemoConfig shape.
		entity: 'tasks',
		strategy: 'all',
		settings: {
			enableRowVirtualization: false,
			enableExpanding: true,
			enableSorting: true,
		},
		render: () => <TreeRowsDemo />,
	},
	{
		key: 'expandable-inline',
		label: 'Expandable rows (inline toggle)',
		description:
			'Opt-out of the auto column via injectExpandColumn={false}; toggle lives next to the name inside the existing column.',
		tags: ['expand', 'inline-toggle', 'variable-height'],
		entity: 'employees',
		strategy: 'all',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 40,
			enableExpanding: true,
			enableSorting: true,
		},
		renderRowDetail: renderEmployeeDetail,
		injectExpandColumn: false,
		transformColumns: fullNameWithExpandToggle,
	},
	{
		key: 'power-user',
		label: 'Power user (all features)',
		description: 'Everything on: sort + filter + hide + pin + resize + DnD + selection + fit-to-width.',
		tags: ['all-features'],
		entity: 'leads',
		strategy: 'all',
		settings: {
			enableRowVirtualization: true,
			estimateRowHeight: 40,
			fitToWidth: true,
			fitToWidthMode: 'scale',
			enableSorting: true,
			enableFilters: true,
			enableHiding: true,
			enableColumnPinning: true,
			enableColumnResizing: true,
			enableColumnDragDrop: true,
			enableRowSelection: true,
		},
	},
];

export const DEMO_BY_KEY: Record<string, DemoConfig> = Object.fromEntries(DEMOS.map((d) => [d.key, d]));
