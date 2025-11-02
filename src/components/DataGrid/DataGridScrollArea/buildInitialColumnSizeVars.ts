import type { Table } from '@tanstack/react-table';

/**
 * Build the initial map of CSS variables (`--col-{id}-size` /
 * `--header-{id}-size` / `--col-{id}-pinned-*` /
 * `--table-total-size`) for the scroll container's first paint,
 * shaped as a style-object ready for the JSX `style` prop.
 *
 * After mount, `useColumnSizingVars` writes the same variables
 * imperatively via `setProperty` on every column-sizing change. This
 * helper exists so the first frame already has the right widths and
 * sticky offsets — without it the browser would render one frame
 * with default sizes before the layout effect runs.
 */
export const buildInitialColumnSizeVars = (table: Table<unknown>): Record<string, string | number> => {
	const vars: Record<string, string | number> = {};
	for (const header of table.getFlatHeaders()) {
		vars[`--header-${header.id}-size`] = header.getSize();
		vars[`--col-${header.column.id}-size`] = header.column.getSize();
	}
	for (const column of table.getVisibleLeafColumns()) {
		const pin = column.getIsPinned();
		if (pin === 'left') {
			vars[`--col-${column.id}-pinned-left`] = `${column.getStart('left')}px`;
			vars[`--col-${column.id}-pinned-z`] = 1;
			vars[`--col-${column.id}-pinned-bg`] = 'white';
		} else if (pin === 'right') {
			vars[`--col-${column.id}-pinned-right`] = `${column.getAfter('right')}px`;
			vars[`--col-${column.id}-pinned-z`] = 1;
			vars[`--col-${column.id}-pinned-bg`] = 'white';
		}
	}
	vars['--table-total-size'] = table.getTotalSize();
	return vars;
};
