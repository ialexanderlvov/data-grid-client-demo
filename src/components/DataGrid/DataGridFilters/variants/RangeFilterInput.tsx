'use no memo';

import type { Column } from '@tanstack/react-table';

import { DebouncedInput } from '../DebouncedInput';
import { FILTER_INPUT_CLASS } from './filterInputStyles';

type Props = {
	column: Column<unknown, unknown>;
};

type RangeTuple = [string | number | undefined, string | number | undefined];

/**
 * Two debounced number inputs representing a `[min, max]` range
 * filter. Pair the column def with `filterFn: 'inNumberRange'` so
 * TanStack's built-in number-range matcher applies the tuple.
 *
 * Each input writes only its half via a functional
 * `setFilterValue`, leaving the other endpoint untouched. Leaving
 * either side empty effectively makes that bound unconstrained.
 */
export const RangeFilterInput = ({ column }: Props) => {
	const [min, max] = (column.getFilterValue() as RangeTuple | undefined) ?? [undefined, undefined];
	return (
		<div className='flex flex-col gap-2'>
			<DebouncedInput
				type='number'
				value={min ?? ''}
				onChange={(next) => column.setFilterValue((old: RangeTuple | undefined) => [next, old?.[1]])}
				placeholder='Min'
				className={FILTER_INPUT_CLASS}
			/>
			<DebouncedInput
				type='number'
				value={max ?? ''}
				onChange={(next) => column.setFilterValue((old: RangeTuple | undefined) => [old?.[0], next])}
				placeholder='Max'
				className={FILTER_INPUT_CLASS}
			/>
		</div>
	);
};
