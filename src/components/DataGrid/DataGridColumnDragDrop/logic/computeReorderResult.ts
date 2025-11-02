import type { Table } from '@tanstack/react-table';
import { arrayMove } from '@dnd-kit/sortable';

export type ReorderResult = {
	/** The new `columnOrder` to commit via `table.setColumnOrder`.
	 *  Includes pinned columns rebased between their original
	 *  unpinned neighbours — see `rebasePinnedColumns`. */
	newOrder: string[];
	/** Pixel offset of the active column's visual slot from the old
	 *  layout to the new one. The caller subtracts this from the
	 *  live `deltaX` to derive the pre-animation `flipDelta` so the
	 *  drop transition starts from the column's on-screen position
	 *  and slides to its new resting slot. */
	visualSlotShift: number;
};

/**
 * Compute the post-drop `columnOrder` and visual slot shift for a
 * drag-drop event. Returns `null` when nothing should change:
 *
 * - the column was dropped on itself,
 * - either the active or the over column is pinned,
 * - or moving the active inside the centre order is a no-op.
 *
 * The reorder operates in `columnOrder` (the raw order), NOT in the
 * visual layout. TanStack hoists pinned columns to the ends of the
 * visual projection on read, but `setColumnOrder` writes the raw
 * order — so calling `arrayMove` on the visual array would silently
 * shift pinned columns' positions in `columnOrder`, and unpinning
 * later would reveal them in unexpected slots. We extract the centre
 * slice (non-pinned ids in `baseOrder`), move within it, then
 * reinsert each pinned column between its original unpinned
 * neighbours via `rebasePinnedColumns`.
 */
export const computeReorderResult = (
	table: Table<unknown>,
	activeColumnId: string,
	overColumnId: string,
): ReorderResult | null => {
	if (activeColumnId === overColumnId) return null;

	const activeCol = table.getColumn(activeColumnId);
	const overCol = table.getColumn(overColumnId);
	if (!activeCol || !overCol) return null;
	// Pinned columns are never valid drag sources or drop targets. The
	// cell-level `disabled` on `useSortable` already filters them out of
	// collision detection; this is the final safety net so the underlying
	// `columnOrder` can't be mangled even if a pinned id ever leaks through.
	if (activeCol.getIsPinned() || overCol.getIsPinned()) return null;

	const stateColumnOrder = table.getState().columnOrder;
	const baseOrder = stateColumnOrder.length > 0 ? stateColumnOrder : table.getAllLeafColumns().map((c) => c.id);
	const { left = [], right = [] } = table.getState().columnPinning;
	const pinned = new Set<string>([...left, ...right]);
	const center = baseOrder.filter((id) => !pinned.has(id));

	const centerOldIdx = center.indexOf(activeColumnId);
	const centerNewIdx = center.indexOf(overColumnId);
	if (centerOldIdx < 0 || centerNewIdx < 0 || centerOldIdx === centerNewIdx) return null;

	const newCenter = arrayMove(center, centerOldIdx, centerNewIdx);
	const newOrder = rebasePinnedColumns(baseOrder, newCenter, pinned);
	const visualSlotShift = computeVisualSlotShift(table, activeColumnId, left, center, right, newCenter);

	return { newOrder, visualSlotShift };
};

/**
 * Reinsert each pinned column between its original adjacent unpinned
 * neighbours from `baseOrder`.
 *
 * Intuition: pinning shouldn't change a column's position relative
 * to its un-pinned siblings. When the user reorders the centre, the
 * pinned column tags along with whichever neighbour stays adjacent.
 * If both neighbours remain adjacent (just swapped, or order
 * preserved), the pinned column lands between them; otherwise it
 * lands right after whichever neighbour comes earlier in the new
 * centre — keeping the unpin outcome as close to "as if the pin
 * never happened" as we can.
 */
const rebasePinnedColumns = (baseOrder: string[], newCenter: string[], pinned: Set<string>): string[] => {
	const result = [...newCenter];

	// Pre-compute each pinned column's nearest unpinned neighbours
	// in `baseOrder`, walking past any other pinned columns. Done
	// once before any splices so the lookups don't depend on
	// intermediate state.
	const neighbourFor = new Map<string, { left?: string; right?: string }>();
	for (let i = 0; i < baseOrder.length; i++) {
		const id = baseOrder[i];
		if (!pinned.has(id)) continue;
		let leftN: string | undefined;
		for (let j = i - 1; j >= 0; j--) {
			if (!pinned.has(baseOrder[j])) {
				leftN = baseOrder[j];
				break;
			}
		}
		let rightN: string | undefined;
		for (let j = i + 1; j < baseOrder.length; j++) {
			if (!pinned.has(baseOrder[j])) {
				rightN = baseOrder[j];
				break;
			}
		}
		neighbourFor.set(id, { left: leftN, right: rightN });
	}

	// Process in REVERSE `baseOrder` order so that when multiple
	// pinned columns share an insertion slot, earlier-in-baseOrder
	// pinned columns splice in BEFORE later ones — preserving their
	// relative ordering inside the resulting `columnOrder`.
	for (let i = baseOrder.length - 1; i >= 0; i--) {
		const id = baseOrder[i];
		if (!pinned.has(id)) continue;
		const info = neighbourFor.get(id);
		const leftIdx = info?.left ? result.indexOf(info.left) : -1;
		const rightIdx = info?.right ? result.indexOf(info.right) : -1;
		let insertAt: number;
		if (leftIdx >= 0 && rightIdx >= 0) insertAt = Math.min(leftIdx, rightIdx) + 1;
		else if (leftIdx >= 0) insertAt = leftIdx + 1;
		else if (rightIdx >= 0) insertAt = rightIdx;
		else insertAt = 0;
		result.splice(insertAt, 0, id);
	}
	return result;
};

/**
 * Compute the pixel shift of the active column's visual slot from
 * the old layout to the new one. The visual layout is
 * `[pinned-left, centre, pinned-right]`; only the centre slice
 * moves, but the active column's absolute on-screen position can
 * shift by the cumulative widths of the columns that swap past it.
 */
const computeVisualSlotShift = (
	table: Table<unknown>,
	activeColumnId: string,
	left: string[],
	oldCenter: string[],
	right: string[],
	newCenter: string[],
): number => {
	const sizes = new Map<string, number>();
	for (const col of table.getVisibleLeafColumns()) sizes.set(col.id, col.getSize());
	const sumBefore = (ids: string[], n: number) => {
		let s = 0;
		for (let i = 0; i < n; i++) s += sizes.get(ids[i]) ?? 0;
		return s;
	};
	const oldVisual = [...left, ...oldCenter, ...right];
	const newVisual = [...left, ...newCenter, ...right];
	const oldSlotLeft = sumBefore(oldVisual, oldVisual.indexOf(activeColumnId));
	const newSlotLeft = sumBefore(newVisual, newVisual.indexOf(activeColumnId));
	return newSlotLeft - oldSlotLeft;
};
