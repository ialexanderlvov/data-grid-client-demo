'use no memo';

import { useLayoutEffect } from 'react';
import type { ColumnPinningState, ColumnSizingInfoState, ColumnSizingState, Table } from '@tanstack/react-table';

/**
 * Push column sizing + pinning state onto the scroll container as CSS
 * variables. Cells read the variables back through constant inline
 * `var(...)` strings, which means widths and sticky offsets update
 * without any React render below `<DataGrid>` — the browser just
 * recomputes the `calc()` / `var()` expressions on the affected
 * elements.
 *
 * Variables written:
 * - `--col-{id}-size` / `--header-{id}-size`: per-column / per-header
 *   width in raw pixels. Cells use them via `calc(var(--col-id-size) * 1px)`.
 * - `--col-{id}-pinned-left` / `--col-{id}-pinned-right`: sticky
 *   offset for pinned cells. Set only on the pinned side; the unused
 *   property is explicitly removed so the cell's `var(..., auto)`
 *   fallback kicks in on unpinned columns.
 * - `--col-{id}-pinned-z`: stacking z-index for pinned cells.
 * - `--col-{id}-pinned-bg`: background colour for pinned cells
 *   (defaults to `white` so they cover non-pinned content during
 *   horizontal scroll).
 * - `--table-total-size`: total table width, consumed by the virtualized
 *   body wrapper to reserve horizontal space.
 *
 * The slices `columnSizing` / `columnSizingInfo` / `columnPinning` are
 * taken as args (rather than read from `table.getState()` inside the
 * effect) so the dep array subscribes the caller to the relevant
 * TanStack slices — only those re-renders flow into this effect.
 */
export const useColumnSizingVars = (
	table: Table<unknown>,
	scrollContainer: HTMLDivElement | null,
	columnSizing: ColumnSizingState,
	columnSizingInfo: ColumnSizingInfoState,
	columnPinning: ColumnPinningState,
) => {
	useLayoutEffect(() => {
		if (!scrollContainer) return;
		for (const header of table.getFlatHeaders()) {
			scrollContainer.style.setProperty(`--header-${header.id}-size`, String(header.getSize()));
			scrollContainer.style.setProperty(`--col-${header.column.id}-size`, String(header.column.getSize()));
		}
		for (const column of table.getVisibleLeafColumns()) {
			const pin = column.getIsPinned();
			if (pin === 'left') {
				scrollContainer.style.setProperty(`--col-${column.id}-pinned-left`, `${column.getStart('left')}px`);
				scrollContainer.style.removeProperty(`--col-${column.id}-pinned-right`);
				scrollContainer.style.setProperty(`--col-${column.id}-pinned-z`, '1');
				scrollContainer.style.setProperty(`--col-${column.id}-pinned-bg`, 'white');
			} else if (pin === 'right') {
				scrollContainer.style.removeProperty(`--col-${column.id}-pinned-left`);
				scrollContainer.style.setProperty(`--col-${column.id}-pinned-right`, `${column.getAfter('right')}px`);
				scrollContainer.style.setProperty(`--col-${column.id}-pinned-z`, '1');
				scrollContainer.style.setProperty(`--col-${column.id}-pinned-bg`, 'white');
			} else {
				scrollContainer.style.removeProperty(`--col-${column.id}-pinned-left`);
				scrollContainer.style.removeProperty(`--col-${column.id}-pinned-right`);
				scrollContainer.style.removeProperty(`--col-${column.id}-pinned-z`);
				scrollContainer.style.removeProperty(`--col-${column.id}-pinned-bg`);
			}
		}
		scrollContainer.style.setProperty('--table-total-size', String(table.getTotalSize()));
	}, [scrollContainer, table, columnSizing, columnSizingInfo, columnPinning]);
};
