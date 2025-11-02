import type { CSSProperties } from 'react';
import type { ColumnPinningPosition } from '@tanstack/react-table';

type Params = {
	headerId: string;
	columnId: string;
	pinned: ColumnPinningPosition | false;
	externalStyle?: CSSProperties;
};

/**
 * Build the inline style for a header cell.
 *
 * - `width` reads `--header-{id}-size` (written by
 *   `useColumnSizingVars`).
 * - Pinned cells upgrade to `position: sticky` and read their
 *   left/right offset + z-index from CSS variables on the scroll
 *   container.
 * - Unpinned cells stay `position: relative` so the absolutely-
 *   positioned resize handle has an anchor, without paying for the
 *   sticky scroll watchers or stacking contexts that pinned cells
 *   would allocate.
 *
 * The cell only re-renders when `pinned` flips (its memo
 * comparator checks the field). Resize of a pinned column nudges
 * the CSS variables and the browser repaints without React walking
 * below `<DataGrid>`.
 */
export const buildHeaderRowCellStyle = ({ headerId, columnId, pinned, externalStyle }: Params): CSSProperties => ({
	width: `calc(var(--header-${headerId}-size) * 1px)`,
	position: pinned ? 'sticky' : 'relative',
	...(pinned && {
		left: `var(--col-${columnId}-pinned-left, auto)`,
		right: `var(--col-${columnId}-pinned-right, auto)`,
		zIndex: `var(--col-${columnId}-pinned-z, auto)` as unknown as number,
	}),
	...externalStyle,
});
