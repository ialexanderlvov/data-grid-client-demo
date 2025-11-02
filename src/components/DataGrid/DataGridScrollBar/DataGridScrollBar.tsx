'use no memo';

import { useRef } from 'react';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { useScrollBarHeaderOffset } from './hooks/useScrollBarHeaderOffset';
import { useScrollBarSync } from './hooks/useScrollBarSync';

import type { DataGridScrollBarProps } from './DataGridScrollBar.props';

/**
 * Proxy scrollbar overlay. The real scroll container hides its
 * native scrollbars (see `DataGridScrollArea`); this component
 * renders a thin, always-visible rail that mirrors the underlying
 * scroll position via `useScrollBarSync`, and offsets itself below
 * the sticky header via `useScrollBarHeaderOffset` so it doesn't
 * cover header cells.
 *
 * One instance per axis — the consumer mounts a horizontal and a
 * vertical bar where needed (typically both, alongside
 * `<DataGridRoot/>`).
 */
export const DataGridScrollBar = ({ orientation, className, ...props }: DataGridScrollBarProps) => {
	const { scrollContainer, headerContainer } = useDataGridContext();
	const scrollBarRef = useRef<HTMLDivElement | null>(null);
	const innerRef = useRef<HTMLDivElement | null>(null);
	const isHorizontal = orientation === 'horizontal';

	useScrollBarSync({ target: scrollContainer, scrollBarRef, innerRef, isHorizontal });
	useScrollBarHeaderOffset({ scrollBarRef, headerContainer, isHorizontal });

	return (
		<div
			ref={scrollBarRef}
			data-slot='data-grid-scrollbar'
			data-orientation={orientation}
			className={cn(
				'absolute z-20',
				isHorizontal
					? 'right-3 bottom-0 left-0 h-3 overflow-x-auto overflow-y-hidden'
					: 'right-0 bottom-3 w-3 overflow-x-hidden overflow-y-auto',
				className,
			)}
			{...props}
		>
			<div ref={innerRef} aria-hidden='true' style={isHorizontal ? { height: 1 } : { width: 1 }} />
		</div>
	);
};
