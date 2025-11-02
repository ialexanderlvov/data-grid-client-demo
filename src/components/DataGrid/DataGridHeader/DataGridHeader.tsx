'use no memo';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { DataGridHeaderRow } from '../DataGridHeaderRow/DataGridHeaderRow';

import type { DataGridHeaderProps } from './DataGridHeader.props';

/**
 * Sticky header slot. Renders one `<DataGridHeaderRow>` per header
 * group (TanStack emits multiple groups when columns are nested under
 * column groups). Registers itself as the `headerContainer` via the
 * context's setter so `useScrollPaddingTop` can measure its height and
 * keep arrow-key navigation parking the focused cell below the header.
 */
export const DataGridHeader = ({ className, ...props }: DataGridHeaderProps) => {
	const { table, setHeaderContainer } = useDataGridContext();

	return (
		<div
			ref={setHeaderContainer}
			data-slot='data-grid-header'
			role='rowgroup'
			className={cn('sticky top-0 z-10 flex min-w-max flex-col border-b border-gray-200 bg-gray-50', className)}
			{...props}
		>
			{table.getHeaderGroups().map((headerGroup) => (
				<DataGridHeaderRow key={headerGroup.id} headerGroup={headerGroup} />
			))}
		</div>
	);
};
