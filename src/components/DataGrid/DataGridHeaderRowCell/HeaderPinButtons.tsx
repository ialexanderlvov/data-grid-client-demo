'use no memo';

import type { Column, ColumnPinningPosition } from '@tanstack/react-table';
import { ArrowLeftToLine, ArrowRightToLine, X } from 'lucide-react';

type Props = {
	column: Column<unknown, unknown>;
	pinned: ColumnPinningPosition | false;
};

const iconButtonClass = 'rounded p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-900';

/**
 * Pin / unpin button cluster, shown on cell hover via `group-hover`.
 *
 * Always renders the two opposite-side pin buttons, plus an unpin
 * button when the column is currently pinned. The button matching the
 * active side is omitted — "Pin left" disappears when the column is
 * already left-pinned, and "Pin right" disappears when it's already
 * right-pinned.
 */
export const HeaderPinButtons = ({ column, pinned }: Props) => (
	<div className='ml-auto hidden gap-0.5 pr-1 group-hover:flex'>
		{pinned !== 'left' && (
			<button
				type='button'
				title='Pin left'
				aria-label='Pin column left'
				onClick={() => column.pin('left')}
				className={iconButtonClass}
			>
				<ArrowLeftToLine className='size-3.5' />
			</button>
		)}
		{pinned && (
			<button
				type='button'
				title='Unpin'
				aria-label='Unpin column'
				onClick={() => column.pin(false)}
				className={iconButtonClass}
			>
				<X className='size-3.5' />
			</button>
		)}
		{pinned !== 'right' && (
			<button
				type='button'
				title='Pin right'
				aria-label='Pin column right'
				onClick={() => column.pin('right')}
				className={iconButtonClass}
			>
				<ArrowRightToLine className='size-3.5' />
			</button>
		)}
	</div>
);
