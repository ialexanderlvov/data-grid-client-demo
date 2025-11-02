'use no memo';

import { useEffect } from 'react';
import type { ColumnSizingState, Table, VisibilityState } from '@tanstack/react-table';

/**
 * Redistribution strategy used when widths need to be re-derived (mount,
 * visibility toggle):
 *
 * - `'scale'`: preserve current widths (including any user resize),
 *   then scale them so their sum equals the viewport. Keeps the
 *   look-and-feel of user resizes across visibility toggles, but a
 *   column that stayed visible while others were hidden retains its
 *   inflated width when they return.
 * - `'reset'`: reset every visible column to its `columnDef.size`
 *   baseline (falling back to `minSize`, then 100px) before scaling.
 *   Always returns to the original column proportions; wipes manual
 *   resizes done between toggles.
 * - `'equal'`: assign every visible column an equal slice of the
 *   viewport, ignoring `columnDef.size` altogether.
 */
export type FitToWidthMode = 'scale' | 'reset' | 'equal';

const FALLBACK_MIN_SIZE = 100;

/**
 * Keep the sum of visible leaf column widths equal to the scroll
 * container's `clientWidth`. Runs on mount, on visibility changes (the
 * effect re-runs because `columnVisibility` is in its deps), and on
 * viewport resize (via `ResizeObserver`).
 *
 * The chosen `mode` only governs mount / visibility-change fits.
 * Viewport resize always uses `'scale'` — resizing the window
 * shouldn't wipe user resizes.
 *
 * One `ResizeObserver` quirk: the browser delivers a synchronous "current
 * size" callback right after `observe()`. We must skip that initial
 * fire — the explicit `fit(mode)` call above schedules
 * `setColumnSizing`, and if the observer's callback reads
 * `c.getSize()` before that commit lands, it overwrites our fit with
 * widths derived from pre-fit state.
 */
export const useFitToWidth = (
	table: Table<unknown>,
	scrollEl: HTMLElement | null,
	enabled: boolean,
	columnVisibility: VisibilityState,
	mode: FitToWidthMode = 'scale',
) => {
	useEffect(() => {
		if (!enabled || !scrollEl) {
			return;
		}

		const fit = (effectiveMode: FitToWidthMode) => {
			const viewport = scrollEl.clientWidth;
			if (viewport <= 0) return;
			const cols = table.getVisibleLeafColumns();
			if (cols.length === 0) return;

			let next: ColumnSizingState;

			if (effectiveMode === 'equal') {
				const equalSize = viewport / cols.length;
				next = {};
				for (const c of cols) {
					next[c.id] = equalSize;
				}
			} else {
				const sizes =
					effectiveMode === 'reset'
						? cols.map((c) => c.columnDef.size ?? c.columnDef.minSize ?? FALLBACK_MIN_SIZE)
						: cols.map((c) => c.getSize());
				const total = sizes.reduce((sum, size) => sum + size, 0);
				// Idempotency guard for `'scale'`: bail when widths already
				// fit within half a pixel. Skipped for `'reset'` so toggling
				// visibility always rebaselines; irrelevant for `'equal'`.
				if (effectiveMode === 'scale' && (total <= 0 || Math.abs(total - viewport) < 0.5)) return;
				if (total <= 0) return;
				const factor = viewport / total;
				next = {};
				for (let i = 0; i < cols.length; i++) {
					next[cols[i].id] = sizes[i] * factor;
				}
			}

			table.setColumnSizing(next);
		};

		fit(mode);

		// See the JSDoc above for why the first observer fire is dropped.
		let isFirstObserveFire = true;
		const observer = new ResizeObserver(() => {
			if (isFirstObserveFire) {
				isFirstObserveFire = false;
				return;
			}
			fit('scale');
		});
		observer.observe(scrollEl);
		return () => observer.disconnect();
	}, [enabled, scrollEl, table, columnVisibility, mode]);
};
