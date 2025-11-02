import type { Table } from '@tanstack/react-table';

import {
	COLUMN_DROP_ANIMATION_EASING,
	COLUMN_DROP_ANIMATION_MS,
	type ColumnDragColdState,
	type ColumnDragHotState,
} from './ColumnDragStateContext';
import { buildVisualColumnOrder } from './logic/buildVisualColumnOrder';

const DRAG_VAR_KEYS = ['drag-transform', 'drag-transition', 'drag-z', 'drag-opacity'] as const;
const TRANSITION_VALUE = `transform ${COLUMN_DROP_ANIMATION_MS}ms ${COLUMN_DROP_ANIMATION_EASING}`;

/** Per-scroll-container cache of the last shift applied to each
 *  non-active column. When `over` doesn't change across rAF frames,
 *  only the active column's `translateX(deltaX)` needs a fresh
 *  write — identity writes on the other N-1 columns are skipped via
 *  this cache. Held in a `WeakMap` so the entries free with the
 *  container itself. */
type ShiftCache = Map<string, number>;
const shiftCaches = new WeakMap<HTMLElement, ShiftCache>();

const getShiftCache = (el: HTMLElement): ShiftCache => {
	let cache = shiftCaches.get(el);
	if (!cache) {
		cache = new Map();
		shiftCaches.set(el, cache);
	}
	return cache;
};

const clearDragVarsForColumn = (el: HTMLElement, columnId: string) => {
	for (const key of DRAG_VAR_KEYS) {
		el.style.removeProperty(`--col-${columnId}-${key}`);
	}
};

/**
 * Translate the column-drag controller's cold + hot state into CSS
 * variables on the scroll container. Called from the provider's
 * rAF-coalesced subscriber; never goes through React. Header and
 * body cells read the variables back through constant inline
 * `var(...)` strings, so reordering, the drop animation, and the
 * dim-of-the-active column happen at native browser speed.
 *
 * The function branches into three cases:
 * 1. Idle (`!activeColumnId && !dropTransition`): clear all drag
 *    variables for every column and empty the shift cache. The
 *    cells fall back to their non-drag styles via the `var(..., fallback)`
 *    defaults.
 * 2. During a drag (`activeColumnId` set): write the active column's
 *    `translateX(deltaX)` and assign neighbouring columns a
 *    `translateX(±activeWidth)` shift if the drag's `over` target
 *    has moved them. Pinned columns are deliberately skipped — a
 *    sticky cell that carried a translate would detach from its
 *    anchor edge.
 * 3. During the drop animation (`dropTransition` set): one branch
 *    paints the pre-animation `translateX(flipDelta)` with no
 *    transition; the next frame paints `translateX(0)` with the
 *    transition active. See `useDropAnimation` for the matching
 *    state machine.
 */
export const writeDragVars = (
	el: HTMLElement,
	table: Table<unknown>,
	cold: ColumnDragColdState,
	hot: ColumnDragHotState,
) => {
	const { activeColumnId, dropTransition } = cold;
	const { deltaX, overColumnId } = hot;
	const rawColumns = table.getVisibleLeafColumns();
	const cache = getShiftCache(el);

	if (!activeColumnId && !dropTransition) {
		for (const col of rawColumns) {
			clearDragVarsForColumn(el, col.id);
		}
		cache.clear();
		return;
	}

	// Build the visual order TanStack uses for `getHeaderGroups`: pinned-left
	// first, then centre, then pinned-right. Cells render in this order, so
	// the shift indices below address each cell by its actual on-screen
	// position — without this remap a pinned column whose raw columnOrder
	// index falls between active and over would receive a `translateX` and
	// slide off its sticky slot.
	const { columns, pinnedIds: pinned } = buildVisualColumnOrder(table);

	if (activeColumnId) {
		const oldIndex = columns.findIndex((c) => c.id === activeColumnId);
		const newIndex = overColumnId ? columns.findIndex((c) => c.id === overColumnId) : -1;
		const activeWidth = oldIndex >= 0 ? columns[oldIndex].getSize() : 0;
		const shouldShift = !!overColumnId && overColumnId !== activeColumnId && oldIndex >= 0 && newIndex >= 0;

		for (let i = 0; i < columns.length; i++) {
			const col = columns[i];
			if (col.id === activeColumnId) {
				// Active column: only `--drag-transform` changes per pointer
				// move. The rest are set once when the drag begins and stay
				// constant — cached as sentinel `NaN` so the equality check
				// below treats them as "already set".
				el.style.setProperty(`--col-${col.id}-drag-transform`, `translateX(${deltaX}px)`);
				if (!cache.has(col.id)) {
					el.style.setProperty(`--col-${col.id}-drag-transition`, 'none');
					el.style.setProperty(`--col-${col.id}-drag-z`, '10');
					el.style.setProperty(`--col-${col.id}-drag-opacity`, '0.5');
					cache.set(col.id, Number.NaN);
				}
				continue;
			}
			// Sticky pinned cells must never carry a translate — moving them
			// detaches them from the viewport edge they're anchored to. With
			// my band modifier `oldIndex`/`newIndex` should both be in the
			// centre range so a pinned `i` is naturally outside the shift
			// window, but the explicit skip keeps that invariant local.
			let shift = 0;
			if (shouldShift && !pinned.has(col.id)) {
				if (oldIndex < newIndex && i > oldIndex && i <= newIndex) {
					shift = -activeWidth;
				} else if (oldIndex > newIndex && i >= newIndex && i < oldIndex) {
					shift = activeWidth;
				}
			}
			// Skip identity writes: the common case during a steady drag is
			// `over` unchanged, so most non-active columns keep the same shift
			// frame-to-frame. Without the cache we'd churn 4 × (N-1)
			// `setProperty` calls per rAF for no visual change.
			if (cache.get(col.id) === shift) continue;
			el.style.setProperty(`--col-${col.id}-drag-transform`, `translateX(${shift}px)`);
			el.style.setProperty(`--col-${col.id}-drag-transition`, TRANSITION_VALUE);
			cache.set(col.id, shift);
		}
		return;
	}

	if (dropTransition) {
		// Coming out of a drag: clear active-column z/opacity sentinels and
		// any leftover shift entries before painting the drop transition.
		for (const col of columns) {
			if (col.id === dropTransition.columnId) {
				cache.delete(col.id);
				continue;
			}
			if (cache.has(col.id)) {
				clearDragVarsForColumn(el, col.id);
				cache.delete(col.id);
			}
		}
		el.style.setProperty(`--col-${dropTransition.columnId}-drag-z`, '10');
		if (dropTransition.animating) {
			el.style.setProperty(`--col-${dropTransition.columnId}-drag-transform`, 'translateX(0px)');
			el.style.setProperty(`--col-${dropTransition.columnId}-drag-transition`, TRANSITION_VALUE);
		} else {
			// Pre-animation frame: snap to the post-reorder flipDelta with no
			// transition, so the next animating=true frame can transition from
			// that to 0.
			el.style.setProperty(
				`--col-${dropTransition.columnId}-drag-transform`,
				`translateX(${dropTransition.flipDelta}px)`,
			);
			el.style.setProperty(`--col-${dropTransition.columnId}-drag-transition`, 'none');
		}
		el.style.removeProperty(`--col-${dropTransition.columnId}-drag-opacity`);
	}
};
