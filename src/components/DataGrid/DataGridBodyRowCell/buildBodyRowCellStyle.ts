import type { CSSProperties } from 'react';
import type { ColumnPinningPosition } from '@tanstack/react-table';

type Params = {
	columnId: string;
	pinned: ColumnPinningPosition | false;
	isRowFocused: boolean;
	externalStyle?: CSSProperties;
};

/** Background colour for pinned cells while the row is focused
 *  (Tailwind `blue-50`). Kept as a named constant so it stays in sync
 *  with the `bg-blue-50` class applied on the row container. */
const ROW_FOCUS_PINNED_BG = '#eff6ff';

/**
 * Build the inline style applied to a body-row cell.
 *
 * Pinning behaviour:
 * - Pinned cells become `position: sticky` and read their offset,
 *   z-index, and background colour through CSS variables on the scroll
 *   container.
 * - Unpinned cells stay statically positioned so the browser doesn't
 *   need to allocate sticky scroll watchers or stacking contexts for
 *   every body cell.
 *
 * Drag follow-along and the drop animation flow entirely through CSS
 * variables written by `DataGridColumnDragDropProvider`'s subscriber.
 * The inline strings stay constant so cells never re-render during a
 * drag. When DnD is off the variables are unset and `var(..., fallback)`
 * defaults to no-op values, leaving the cell's box unaffected.
 * `drag-z` takes precedence over `pinned-z`; outside of a drag it falls
 * through to `pinned-z` (or `auto` for unpinned cells).
 *
 * Row-mode focus: pinned cells temporarily swap their opaque background
 * for the same blue tint the row container uses. Without this, pinned
 * cells would stay white and visually punch holes in the row-mode
 * highlight band.
 */
export const buildBodyRowCellStyle = ({ columnId, pinned, isRowFocused, externalStyle }: Params): CSSProperties => ({
	width: `calc(var(--col-${columnId}-size) * 1px)`,
	transform: `var(--col-${columnId}-drag-transform, none)`,
	transition: `var(--col-${columnId}-drag-transition, none)`,
	opacity: `var(--col-${columnId}-drag-opacity, 1)` as unknown as number,
	...(pinned && {
		position: 'sticky' as const,
		left: `var(--col-${columnId}-pinned-left, auto)`,
		right: `var(--col-${columnId}-pinned-right, auto)`,
		background: isRowFocused ? ROW_FOCUS_PINNED_BG : `var(--col-${columnId}-pinned-bg, transparent)`,
	}),
	zIndex: `var(--col-${columnId}-drag-z, var(--col-${columnId}-pinned-z, auto))` as unknown as number,
	...externalStyle,
});
