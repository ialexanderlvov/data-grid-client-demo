'use no memo';

import type { Column } from '@tanstack/react-table';

import { cn } from '../../../../utils/cn';
import { FILTER_INPUT_CLASS } from './filterInputStyles';

import '../columnMeta';

type Props = {
	column: Column<unknown, unknown>;
};

/**
 * Native `<select>` for columns whose `meta.filterVariant` is
 * `'select'`. Options come from `meta.filterOptions`. The empty
 * "All" option resets the filter (writes `undefined`, so TanStack
 * treats the column as unfiltered) rather than committing an empty
 * string match.
 */
export const SelectFilterInput = ({ column }: Props) => {
	const value = (column.getFilterValue() as string | undefined) ?? '';
	const options = column.columnDef.meta?.filterOptions ?? [];
	return (
		<select
			value={value}
			onChange={(event) => column.setFilterValue(event.target.value === '' ? undefined : event.target.value)}
			className={cn(FILTER_INPUT_CLASS, 'cursor-pointer')}
		>
			<option value=''>All</option>
			{options.map((opt) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
	);
};
