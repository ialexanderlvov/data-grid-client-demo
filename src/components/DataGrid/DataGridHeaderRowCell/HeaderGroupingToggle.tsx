'use no memo';

import type { Header } from '@tanstack/react-table';
import { Layers } from 'lucide-react';

import { cn } from '../../../utils/cn';

type Props = {
	header: Header<unknown, unknown>;
	/** Position of this column inside `state.grouping` (0-based), or
	 *  `false` when it isn't grouped. */
	groupedIndex: number | false;
};

/**
 * Toggle button that adds or removes the column from `state.grouping`.
 *
 * - **Inactive** (column not grouped): a faded `Layers` icon, only
 *   visible while the cell is hovered.
 * - **Active** (column grouped): a green `G{N+1}` badge showing the
 *   column's position in the grouping order.
 *
 * The grouped position is taken from the prop rather than read off
 * `header.column.getGroupedIndex()` directly, so the memoized header
 * cell can bust the comparator without subscribing to the full
 * `grouping` slice itself.
 */
export const HeaderGroupingToggle = ({ header, groupedIndex }: Props) => {
	const toggleGrouping = header.column.getToggleGroupingHandler();
	const isGrouped = groupedIndex !== false;

	return (
		<button
			type='button'
			onClick={toggleGrouping}
			aria-label={isGrouped ? 'Remove from grouping' : 'Group by this column'}
			aria-pressed={isGrouped}
			title={isGrouped ? `Grouped (position ${groupedIndex + 1})` : 'Group by'}
			className={cn(
				'inline-flex size-5 shrink-0 items-center justify-center rounded transition-opacity',
				isGrouped
					? 'text-emerald-600 opacity-100 hover:bg-emerald-50'
					: 'text-gray-400 opacity-0 hover:bg-gray-200 hover:text-gray-700 group-hover:opacity-100',
			)}
		>
			{isGrouped ? <span className='text-[10px] font-bold'>G{groupedIndex + 1}</span> : <Layers className='size-3.5' />}
		</button>
	);
};
