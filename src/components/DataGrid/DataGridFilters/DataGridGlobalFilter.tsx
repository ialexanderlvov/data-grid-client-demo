'use no memo';

import { Search, X } from 'lucide-react';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';

import { DebouncedInput } from './DebouncedInput';

import './columnMeta';

type Props = {
	placeholder?: string;
	className?: string;
};

/**
 * Cross-column search input wired to TanStack's `globalFilter` slice.
 * Renders nothing when filters are turned off at the table level, so
 * consumers can mount this unconditionally and have it disappear when
 * the feature is disabled in the settings panel.
 *
 * Re-renders when `globalFilter` changes because the context value
 * busts on that slice — keeps the input in sync with external writes
 * (e.g. a "clear all filters" button or a URL-driven reset).
 */
export const DataGridGlobalFilter = ({ placeholder = 'Search all columns…', className }: Props) => {
	const { table, globalFilter } = useDataGridContext();
	if (table.options.enableFilters === false || table.options.enableGlobalFilter === false) {
		return null;
	}

	const value = typeof globalFilter === 'string' ? globalFilter : '';
	const hasValue = value.length > 0;

	return (
		<div className={cn('relative inline-flex items-center', className)}>
			<Search aria-hidden className='pointer-events-none absolute left-2 size-4 text-gray-400' />
			<DebouncedInput
				type='search'
				value={value}
				onChange={(next) => table.setGlobalFilter(next === '' ? undefined : next)}
				placeholder={placeholder}
				className='w-56 rounded border border-gray-300 py-1 pr-7 pl-7 text-sm focus:border-gray-900 focus:outline-none'
			/>
			{hasValue && (
				<button
					type='button'
					onClick={() => table.setGlobalFilter(undefined)}
					aria-label='Clear search'
					className='absolute right-1 inline-flex size-5 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700'
				>
					<X className='size-3.5' />
				</button>
			)}
		</div>
	);
};
