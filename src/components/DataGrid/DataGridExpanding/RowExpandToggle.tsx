'use no memo';

import type { Row } from '@tanstack/react-table';
import { ChevronDown, ChevronRight } from 'lucide-react';

import { cn } from '../../../utils/cn';

type Props<T> = {
	row: Row<T>;
	className?: string;
};

/**
 * Reusable expand-toggle button. Drop into any column's `cell`
 * renderer when opting out of the auto-injected expand column
 * (`injectExpandColumn: false` on `useDataGrid()`). Reads
 * `row.getIsExpanded()` + `row.getToggleExpandedHandler()` so it
 * stays in sync with TanStack's expand state regardless of where
 * in the row it's mounted.
 */
export const RowExpandToggle = <T,>({ row, className }: Props<T>) => {
	const canExpand = row.getCanExpand();
	const expanded = row.getIsExpanded();
	return (
		<button
			type='button'
			onClick={canExpand ? row.getToggleExpandedHandler() : undefined}
			disabled={!canExpand}
			aria-label={expanded ? 'Collapse row' : 'Expand row'}
			aria-expanded={expanded}
			className={cn(
				'inline-flex size-6 shrink-0 items-center justify-center rounded text-gray-500 hover:bg-gray-200 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-30',
				className,
			)}
		>
			{expanded ? <ChevronDown className='size-4' /> : <ChevronRight className='size-4' />}
		</button>
	);
};
