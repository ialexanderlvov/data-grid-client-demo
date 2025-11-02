'use no memo';

import { type KeyboardEvent, type ReactNode } from 'react';
import type { Header, SortDirection } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

type Props = {
	header: Header<unknown, unknown>;
	sorted: false | SortDirection;
	/** Rendered header text — the output of `flexRender(columnDef.header, ...)`. */
	children: ReactNode;
};

/** Human-readable label for the action a click would perform next.
 *  Used as the click target's `title` attribute. */
const labelForNextOrder = (next: false | SortDirection): string | undefined => {
	if (next === 'asc') return 'Sort ascending';
	if (next === 'desc') return 'Sort descending';
	return 'Clear sort';
};

/**
 * Click + keyboard target for column sorting. Wraps the header text
 * and the sort-direction indicator. Rendered as a `role="button"`
 * div rather than a real `<button>` so the consumer's
 * `flexRender(columnDef.header, ...)` can contain interactive elements
 * (links, icon buttons) without ending up nested inside a button.
 *
 * `flex-1` makes the whole remaining area inside the cell clickable
 * — a click anywhere on the header (outside the drag handle / pin
 * buttons / resize handle) toggles sort, matching Excel / Linear UX.
 * Keyboard activation is via Enter / Space.
 *
 * The "no current sort" state shows a faded `ChevronsUpDown` hint
 * that only appears on cell hover (via `group-hover`) — unsorted
 * columns shouldn't look visually noisy.
 */
export const HeaderSortToggle = ({ header, sorted, children }: Props) => {
	const toggleSort = header.column.getToggleSortingHandler();
	const sortTitle = labelForNextOrder(header.column.getNextSortingOrder());

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (!toggleSort) return;
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			toggleSort(event);
		}
	};

	return (
		<div
			data-slot='data-grid-header-row-cell-sort'
			role='button'
			tabIndex={0}
			onClick={toggleSort}
			onKeyDown={onKeyDown}
			title={sortTitle}
			className='flex min-w-0 flex-1 cursor-pointer items-center gap-1'
		>
			<span className='min-w-0 truncate'>{children}</span>
			{sorted === 'asc' ? (
				<ArrowUp className='size-3.5 shrink-0 text-gray-700' />
			) : sorted === 'desc' ? (
				<ArrowDown className='size-3.5 shrink-0 text-gray-700' />
			) : (
				<ChevronsUpDown aria-hidden className='size-3.5 shrink-0 text-gray-400 opacity-0 group-hover:opacity-100' />
			)}
		</div>
	);
};
