'use no memo';

import type { Column } from '@tanstack/react-table';

import { DebouncedInput } from '../DebouncedInput';
import { FILTER_INPUT_CLASS } from './filterInputStyles';

type Props = {
	column: Column<unknown, unknown>;
};

/**
 * Default column-filter input — a debounced text field. Used when
 * `column.columnDef.meta.filterVariant` is `'text'` or unset.
 *
 * `autoFocus` is on because text is the default variant and the
 * popover opens with this control as the obvious target; the range
 * and select variants don't autofocus.
 */
export const TextFilterInput = ({ column }: Props) => {
	const value = (column.getFilterValue() as string | undefined) ?? '';
	return (
		<DebouncedInput
			type='text'
			value={value}
			onChange={(next) => column.setFilterValue(next === '' ? undefined : next)}
			placeholder='Filter…'
			className={FILTER_INPUT_CLASS}
			autoFocus
		/>
	);
};
