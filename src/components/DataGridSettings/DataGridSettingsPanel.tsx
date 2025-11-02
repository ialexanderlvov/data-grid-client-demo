import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RotateCcw, Settings } from 'lucide-react';

import { cn } from '../../utils/cn';
import { LatencyInput } from '../LatencyInput';

import {
	useDataGridSettings,
	type DataGridSettings,
	type FitToWidthMode,
	type GroupedColumnMode,
	type NavigationMode,
} from './DataGridSettingsContext';

const FIT_TO_WIDTH_MODES: ReadonlyArray<{ value: FitToWidthMode; label: string; hint: string }> = [
	{ value: 'scale', label: 'Scale current', hint: 'Preserve user resizes; just fit sum to viewport' },
	{ value: 'reset', label: 'Reset to defaults', hint: 'Restore columnDef.size baseline on hide/show' },
	{ value: 'equal', label: 'Equal split', hint: 'Give every visible column the same width' },
];

// `false` is a valid TanStack value (= stay in place) but radio inputs can't
// hold a boolean — bridge via a string key. `GROUP_MODE_VALUES` is the
// lookup back to the real value passed into the table.
type GroupedModeKey = 'reorder' | 'remove' | 'stay';
const GROUP_MODE_VALUES: Record<GroupedModeKey, GroupedColumnMode> = {
	reorder: 'reorder',
	remove: 'remove',
	stay: false,
};
const GROUPED_COLUMN_MODES: ReadonlyArray<{ key: GroupedModeKey; label: string; hint: string }> = [
	{ key: 'reorder', label: 'Move to front', hint: "Grouped column slides to the table's start (TanStack default)" },
	{
		key: 'stay',
		label: 'Stay in place',
		hint: 'Grouped column keeps its original position; leaf cells become placeholders',
	},
	{
		key: 'remove',
		label: 'Hide grouped column',
		hint: 'Column disappears from the table; value still shows in the parent row',
	},
];
const groupedModeKeyOf = (mode: GroupedColumnMode): GroupedModeKey =>
	mode === false ? 'stay' : mode === 'remove' ? 'remove' : 'reorder';

const NAVIGATION_MODES: ReadonlyArray<{ value: NavigationMode; label: string; hint: string }> = [
	{ value: 'cell', label: 'Cell', hint: 'Arrows move ±1 cell; Enter starts edit or expands; Escape demotes to row' },
	{ value: 'row', label: 'Row', hint: 'Arrows move ±1 row; ArrowRight drills into cell mode; Enter toggles expand' },
];

type BoolToggle = {
	key: keyof DataGridSettings;
	label: string;
	hint?: string;
};

type NumberRow = {
	key: 'estimateRowHeight' | 'rowOverscan' | 'reachBottomThreshold';
	label: string;
	hint?: string;
	min: number;
	step: number;
};

const FEATURE_TOGGLES: BoolToggle[] = [
	{ key: 'enableColumnResizing', label: 'Column resize', hint: 'Drag right edge of header cell' },
	{ key: 'enableColumnPinning', label: 'Column pinning', hint: 'Pin / unpin via header hover buttons' },
	{ key: 'enableHiding', label: 'Column visibility', hint: 'Hide / show columns via the Columns dropdown' },
	{ key: 'enableColumnDragDrop', label: 'Column drag & drop', hint: 'Drag header by its grip handle to reorder' },
	{ key: 'enableSorting', label: 'Sorting', hint: 'Click header to toggle asc / desc; shift-click for multi-sort' },
	{
		key: 'enableRowSelection',
		label: 'Row selection',
		hint: 'Adds a pinned-left checkbox column for per-row + select-all',
	},
	{
		key: 'enableFilters',
		label: 'Filtering',
		hint: 'Global search + per-column filter popover (text / range / select via column meta)',
	},
	{
		key: 'enableExpanding',
		label: 'Expandable rows',
		hint: 'Adds a pinned-left toggle column; expanded row grows to fit a detail panel (auto-flips enableDynamicRowHeights)',
	},
	{
		key: 'enableGrouping',
		label: 'Row grouping',
		hint: 'Each accessor header gets a "group by" toggle — clicking rolls rows up under a virtual parent with aggregated sibling cells',
	},
	{
		key: 'enableEditing',
		label: 'Cell editing',
		hint: 'Click a cell with `meta.editVariant` to edit inline; commits via `meta.updateData`',
	},
	{
		key: 'enableKeyboardNavigation',
		label: 'Keyboard navigation',
		hint: 'Arrows / PgUp/Dn / Home/End / Enter / F2 / Space / Esc on a focused cell — cell mode + row mode',
	},
	{ key: 'fitToWidth', label: 'Fit to width', hint: 'Scale columns to viewport; resize redistributes' },
];

const VIRTUALIZATION_TOGGLES: BoolToggle[] = [
	{
		key: 'enableRowVirtualization',
		label: 'Row virtualization',
		hint: 'Render only rows in viewport (+ row overscan)',
	},
	{
		key: 'enableDynamicRowHeights',
		label: 'Dynamic row heights',
		hint: 'Measure each row instead of forcing estimate',
	},
];

const NUMBER_INPUTS: NumberRow[] = [
	{ key: 'estimateRowHeight', label: 'Row height (px)', min: 1, step: 4 },
	{ key: 'rowOverscan', label: 'Row overscan (rows)', min: 0, step: 1 },
	{ key: 'reachBottomThreshold', label: 'Reach-bottom threshold (px)', min: 0, step: 50 },
];

type Props = {
	// Element the panel content is portalled into. Provided by App via a
	// ref-callback so we don't have to do a brittle `document.getElementById`
	// lookup during render before the host has actually mounted.
	target: HTMLElement | null;
};

export const DataGridSettingsPanel = ({ target }: Props) => {
	const ctx = useDataGridSettings();
	const [isOpen, setIsOpen] = useState(false);
	const wrapperRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!isOpen) return;
		const onClick = (event: MouseEvent) => {
			if (!wrapperRef.current?.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setIsOpen(false);
		};
		document.addEventListener('mousedown', onClick);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('mousedown', onClick);
			document.removeEventListener('keydown', onKey);
		};
	}, [isOpen]);

	if (!ctx || !target) return null;

	const { settings, setSetting, resetSettings, isModified } = ctx;

	const renderToggle = (row: BoolToggle) => (
		<label key={row.key} className='flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 hover:bg-gray-50'>
			<input
				type='checkbox'
				checked={Boolean(settings[row.key])}
				onChange={(event) => setSetting(row.key, event.target.checked as never)}
				className='mt-0.5 size-4 shrink-0 accent-gray-900'
			/>
			<span className='flex flex-col'>
				<span className='text-sm font-medium text-gray-900'>{row.label}</span>
				{row.hint ? <span className='text-xs text-gray-500'>{row.hint}</span> : null}
			</span>
		</label>
	);

	const renderNumber = (row: NumberRow) => (
		<label key={row.key} className='flex items-center justify-between gap-2 px-2 py-1.5'>
			<span className='flex flex-col text-sm font-medium text-gray-900'>
				{row.label}
				{row.hint ? <span className='text-xs font-normal text-gray-500'>{row.hint}</span> : null}
			</span>
			<input
				type='number'
				min={row.min}
				step={row.step}
				inputMode='numeric'
				value={settings[row.key]}
				onChange={(event) => {
					const parsed = Number(event.target.value);
					if (!Number.isFinite(parsed) || parsed < row.min) return;
					setSetting(row.key, parsed);
				}}
				className='w-20 rounded border border-gray-300 px-2 py-1 text-right text-sm focus:border-gray-900 focus:outline-none'
			/>
		</label>
	);

	const content = (
		<div ref={wrapperRef} className='relative'>
			<button
				type='button'
				onClick={() => setIsOpen((v) => !v)}
				aria-label='DataGrid settings'
				aria-expanded={isOpen}
				className={cn(
					'relative inline-flex size-9 items-center justify-center rounded text-gray-700 transition-colors hover:bg-gray-100',
					isOpen && 'bg-gray-100',
				)}
			>
				<Settings className='size-5' />
				{isModified && <span aria-hidden className='absolute top-1.5 right-1.5 size-2 rounded-full bg-blue-500' />}
			</button>
			{isOpen && (
				<div className='absolute top-full right-0 z-50 mt-1 flex max-h-[calc(100vh-4rem)] w-80 flex-col overflow-y-auto rounded-md border border-gray-200 bg-white p-3 shadow-lg'>
					<div className='mb-3 flex items-center justify-between'>
						<div className='text-xs font-semibold tracking-wide text-gray-500 uppercase'>Page settings</div>
						<button
							type='button'
							onClick={resetSettings}
							disabled={!isModified}
							title='Reset this page to its defaults'
							className={cn(
								'inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors',
								isModified ? 'text-gray-700 hover:bg-gray-100' : 'cursor-not-allowed text-gray-400',
							)}
						>
							<RotateCcw className='size-3.5' />
							Reset
						</button>
					</div>

					<div className='mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase'>Features</div>
					<div className='flex flex-col gap-1'>{FEATURE_TOGGLES.map(renderToggle)}</div>

					{settings.fitToWidth && (
						<div className='mt-3 border-t border-gray-200 pt-3'>
							<div className='mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase'>
								Fit-to-width recalc
							</div>
							<div className='flex flex-col gap-1'>
								{FIT_TO_WIDTH_MODES.map((opt) => (
									<label
										key={opt.value}
										className='flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 hover:bg-gray-50'
									>
										<input
											type='radio'
											name='fitToWidthMode'
											value={opt.value}
											checked={settings.fitToWidthMode === opt.value}
											onChange={() => setSetting('fitToWidthMode', opt.value)}
											className='mt-0.5 size-4 shrink-0 accent-gray-900'
										/>
										<span className='flex flex-col'>
											<span className='text-sm font-medium text-gray-900'>{opt.label}</span>
											<span className='text-xs text-gray-500'>{opt.hint}</span>
										</span>
									</label>
								))}
							</div>
						</div>
					)}

					{settings.enableGrouping && (
						<div className='mt-3 border-t border-gray-200 pt-3'>
							<div className='mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase'>
								Grouped column placement
							</div>
							<div className='flex flex-col gap-1'>
								{GROUPED_COLUMN_MODES.map((opt) => {
									const currentKey = groupedModeKeyOf(settings.groupedColumnMode);
									return (
										<label
											key={opt.key}
											className='flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 hover:bg-gray-50'
										>
											<input
												type='radio'
												name='groupedColumnMode'
												value={opt.key}
												checked={currentKey === opt.key}
												onChange={() => setSetting('groupedColumnMode', GROUP_MODE_VALUES[opt.key])}
												className='mt-0.5 size-4 shrink-0 accent-gray-900'
											/>
											<span className='flex flex-col'>
												<span className='text-sm font-medium text-gray-900'>{opt.label}</span>
												<span className='text-xs text-gray-500'>{opt.hint}</span>
											</span>
										</label>
									);
								})}
							</div>
						</div>
					)}

					{settings.enableKeyboardNavigation && (
						<div className='mt-3 border-t border-gray-200 pt-3'>
							<div className='mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase'>Navigation mode</div>
							<div className='flex flex-col gap-1'>
								{NAVIGATION_MODES.map((opt) => (
									<label
										key={opt.value}
										className='flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 hover:bg-gray-50'
									>
										<input
											type='radio'
											name='defaultNavigationMode'
											value={opt.value}
											checked={settings.defaultNavigationMode === opt.value}
											onChange={() => setSetting('defaultNavigationMode', opt.value)}
											className='mt-0.5 size-4 shrink-0 accent-gray-900'
										/>
										<span className='flex flex-col'>
											<span className='text-sm font-medium text-gray-900'>{opt.label}</span>
											<span className='text-xs text-gray-500'>{opt.hint}</span>
										</span>
									</label>
								))}
							</div>
						</div>
					)}

					<div className='mt-3 border-t border-gray-200 pt-3'>
						<div className='mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase'>Virtualization</div>
						<div className='flex flex-col gap-1'>{VIRTUALIZATION_TOGGLES.map(renderToggle)}</div>
						<div className='mt-1 flex flex-col gap-0.5'>{NUMBER_INPUTS.map(renderNumber)}</div>
					</div>

					<div className='mt-3 border-t border-gray-200 pt-3'>
						<div className='mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase'>Mock API</div>
						<div className='px-2 py-1.5'>
							<LatencyInput />
						</div>
					</div>
				</div>
			)}
		</div>
	);

	return createPortal(content, target);
};
