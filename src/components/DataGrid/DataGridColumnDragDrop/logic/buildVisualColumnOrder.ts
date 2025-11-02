import type { Column, Table } from '@tanstack/react-table';

export type VisualColumnOrder = {
	/** Full visual layout — `[leftPinnedCols, centerCols, rightPinnedCols]`. */
	columns: Column<unknown, unknown>[];
	/** Left-pinned columns, in `state.columnPinning.left` order. */
	leftPinnedCols: Column<unknown, unknown>[];
	/** Right-pinned columns, in `state.columnPinning.right` order. */
	rightPinnedCols: Column<unknown, unknown>[];
	/** Centre (unpinned) columns, in their current `columnOrder` order. */
	centerCols: Column<unknown, unknown>[];
	/** `O(1)` lookup for "is this column pinned to either side". */
	pinnedIds: ReadonlySet<string>;
};

/**
 * Build the visual column order that TanStack uses for
 * `getHeaderGroups`: left-pinned first (in the pinning array's own
 * order), then centre (in `columnOrder`), then right-pinned. Header
 * and body cells are rendered in this order, so callers can address
 * each cell by its actual on-screen position rather than the raw
 * `columnOrder` slot.
 *
 * Shared between `writeDragVars` (the per-frame CSS-variable writer)
 * and the drag-start clamp computation in
 * `computeDragClampBounds` (which sums pinned widths to derive the
 * legal `deltaX` band).
 */
export const buildVisualColumnOrder = (table: Table<unknown>): VisualColumnOrder => {
	const { left = [], right = [] } = table.getState().columnPinning;
	const pinnedIds: ReadonlySet<string> = new Set<string>([...left, ...right]);
	const rawColumns = table.getVisibleLeafColumns();
	const colMap = new Map(rawColumns.map((c) => [c.id, c]));
	const leftPinnedCols = left.map((id) => colMap.get(id)).filter((c): c is NonNullable<typeof c> => !!c);
	const rightPinnedCols = right.map((id) => colMap.get(id)).filter((c): c is NonNullable<typeof c> => !!c);
	const centerCols = rawColumns.filter((c) => !pinnedIds.has(c.id));
	return {
		columns: [...leftPinnedCols, ...centerCols, ...rightPinnedCols],
		leftPinnedCols,
		rightPinnedCols,
		centerCols,
		pinnedIds,
	};
};
