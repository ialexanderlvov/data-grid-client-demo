'use no memo';

import { useMemo, type CSSProperties } from 'react';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { buildInitialColumnSizeVars } from './buildInitialColumnSizeVars';

import type { DataGridScrollAreaProps } from './DataGridScrollArea.props';

/**
 * The grid's scroll container. Registers itself as
 * `scrollContainer` on the grid context via `setScrollContainer`,
 * which then becomes the target for:
 *
 * - column-sizing / pinning CSS variables
 *   (`useColumnSizingVars`),
 * - the column drag-and-drop variable writer (`writeDragVars`),
 * - the keyboard navigation listeners
 *   (`useKeyboardNavigation`),
 * - the reach-bottom notifier
 *   (`useReachBottomNotifier`).
 *
 * `tabIndex={0}` is set only when keyboard navigation is on —
 * otherwise the container would still be Tab-focusable but ignore
 * key presses, which is a confusing focus stop. `outline-none`
 * mutes the browser's default focus ring on the container itself;
 * the per-cell ring (see `DataGridBodyRowCell`) carries the visible
 * focus instead.
 *
 * The initial column-size variables are emitted inline via
 * `style` so the first frame has the right widths and sticky
 * offsets. After mount, `useColumnSizingVars` writes the same
 * variables imperatively via `setProperty` — this memo
 * intentionally has stable deps and never recomputes.
 */
export const DataGridScrollArea = ({ children, className, style, ...props }: DataGridScrollAreaProps) => {
	const { setScrollContainer, table, enableKeyboardNavigation } = useDataGridContext();

	const initialColumnSizeVars = useMemo(() => buildInitialColumnSizeVars(table), [table]);

	return (
		<div
			ref={setScrollContainer}
			data-slot='data-grid-scroll-area'
			tabIndex={enableKeyboardNavigation ? 0 : undefined}
			style={{ ...initialColumnSizeVars, ...style } as CSSProperties}
			className={cn(
				'scrollbar-none flex min-h-0 flex-1 flex-col overflow-auto [&::-webkit-scrollbar]:hidden',
				enableKeyboardNavigation && 'outline-none',
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
};
