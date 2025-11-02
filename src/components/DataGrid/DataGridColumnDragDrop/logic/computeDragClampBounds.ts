import type { Table } from '@tanstack/react-table';

import { buildVisualColumnOrder } from './buildVisualColumnOrder';

export type DragClampBounds = {
	/** Minimum `deltaX` allowed — keeps the dragged column's left
	 *  edge at or past the left-pinned band's right edge. */
	min: number;
	/** Maximum `deltaX` allowed — keeps the dragged column's right
	 *  edge at or before the right-pinned band's left edge. */
	max: number;
};

/**
 * Pre-compute the legal `deltaX` band for the currently dragging
 * column. Column widths and pinning don't change mid-drag, so this
 * is calculated once in `onDragStart` instead of on every pointer
 * event.
 *
 * Both bounds are in flow coordinates — at rest the flow projection
 * matches what the user sees on screen, so clamping `event.delta.x`
 * into `[min, max]` keeps the dragged cell inside the unpinned band
 * without further conversion.
 *
 * dnd-kit's `event.delta` is the raw pointer translate; modifiers
 * don't reshape it. That's why we can't rely on a `<DndContext>`
 * modifier alone to keep the visual inside the band — the caller
 * clamps `event.delta.x` into the returned range on every pointer
 * event.
 */
export const computeDragClampBounds = (table: Table<unknown>, activeColumnId: string): DragClampBounds => {
	const { columns, leftPinnedCols, rightPinnedCols } = buildVisualColumnOrder(table);

	let leftPinnedWidth = 0;
	for (const c of leftPinnedCols) leftPinnedWidth += c.getSize();
	let rightPinnedWidth = 0;
	for (const c of rightPinnedCols) rightPinnedWidth += c.getSize();

	let totalWidth = 0;
	let activeFlowLeft = 0;
	let activeWidth = 0;
	let seenActive = false;
	for (const c of columns) {
		const w = c.getSize();
		totalWidth += w;
		if (seenActive) continue;
		if (c.id === activeColumnId) {
			activeWidth = w;
			seenActive = true;
		} else {
			activeFlowLeft += w;
		}
	}

	return {
		min: leftPinnedWidth - activeFlowLeft,
		max: totalWidth - rightPinnedWidth - activeFlowLeft - activeWidth,
	};
};
