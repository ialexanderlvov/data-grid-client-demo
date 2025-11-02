'use no memo';

import type { MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from 'react';

type Props = {
	onResizeStart: (event: ReactMouseEvent | ReactTouchEvent) => void;
	onResetSize: () => void;
};

/**
 * Absolute-positioned drag handle on the right edge of a header cell.
 *
 * - `onResizeStart` is wired to both `mousedown` and `touchstart`;
 *   TanStack provides the actual move + commit logic, while the
 *   fit-to-width variant supplies a custom handler that redistributes
 *   the drag between this column and its neighbour.
 * - Double-click resets the column to its natural size via
 *   `onResetSize`.
 *
 * The `:active` Tailwind variant covers the entire drag gesture — the
 * browser keeps the handle `:active` between `pointerdown` and
 * `pointerup` even when the cursor leaves the handle. That lets the
 * highlighted state come from CSS rather than React state, so the
 * cell tree can stay bail-out friendly without losing visual feedback
 * during the drag.
 */
export const HeaderResizeHandle = ({ onResizeStart, onResetSize }: Props) => (
	<div
		data-slot='data-grid-header-row-cell-resizer'
		role='separator'
		aria-orientation='vertical'
		onMouseDown={onResizeStart}
		onTouchStart={onResizeStart}
		onDoubleClick={onResetSize}
		onClick={(e) => e.stopPropagation()}
		className='absolute top-0 right-0 z-10 h-full w-1 cursor-col-resize touch-none bg-gray-300 opacity-0 transition-opacity select-none group-hover:opacity-100 active:bg-blue-500 active:opacity-100'
	/>
);
