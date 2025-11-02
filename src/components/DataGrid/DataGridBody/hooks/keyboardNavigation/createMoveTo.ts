import type { Column, Row } from '@tanstack/react-table';

import type { MoveFocusFn, UseKeyboardNavigationParams } from './types';

/**
 * Build the `moveTo(rowIndex, columnIndex)` function used by every
 * keydown dispatcher. The returned mover:
 *
 * 1. Clamps both indices into the current rows / columns ranges so
 *    callers can pass arithmetic results without worrying about edges.
 * 2. Writes the new `focusedCell` via the supplied setter.
 * 3. Brings the target into view in two steps:
 *    - If a virtualizer is supplied, `scrollToIndex` is called first to
 *      mount the target row's DOM element when it falls outside the
 *      currently mounted window.
 *    - On the next animation frame (giving React time to flush the
 *      virtualizer's render), the cell element is looked up by its
 *      `data-row-id` / `data-column-id` attrs and
 *      `scrollIntoView({ block: 'nearest' })` does the final visual
 *      adjustment. The browser honours `scroll-padding-top` (written
 *      by `useScrollPaddingTop`) so the focused cell lands *below* the
 *      sticky header — solving the "focus parked one row past the
 *      viewport" bug for both virtualized and non-virtualized modes
 *      through one code path.
 *
 * `CSS.escape` wraps both ids because TanStack's `getRowId` can return
 * arbitrary strings (UUIDs, ids with dots or colons, etc.) that would
 * otherwise break the attribute selector.
 */
export const createMoveTo = <TData>(
	params: UseKeyboardNavigationParams<TData>,
	visibleColumns: Column<TData, unknown>[],
	rows: Row<TData>[],
	container: HTMLDivElement,
): MoveFocusFn => {
	return (rowIndex, columnIndex) => {
		const clampedRowIndex = Math.max(0, Math.min(rows.length - 1, rowIndex));
		const clampedColumnIndex = Math.max(0, Math.min(visibleColumns.length - 1, columnIndex));
		const row = rows[clampedRowIndex];
		const column = visibleColumns[clampedColumnIndex];
		if (!row || !column) return;
		params.setFocusedCell({ rowId: row.id, columnId: column.id });
		params.virtualizer?.scrollToIndex(clampedRowIndex, { align: 'auto' });
		requestAnimationFrame(() => {
			const cellEl = container.querySelector(
				`[data-row-id="${CSS.escape(row.id)}"][data-column-id="${CSS.escape(column.id)}"]`,
			);
			if (cellEl instanceof HTMLElement) {
				cellEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
			}
		});
	};
};
