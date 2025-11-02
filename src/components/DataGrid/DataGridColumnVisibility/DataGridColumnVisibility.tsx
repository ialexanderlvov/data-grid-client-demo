'use no memo';

import { Columns3 } from 'lucide-react';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { ColumnVisibilityList } from './ColumnVisibilityList';
import { useDismissOnOutside } from './useDismissOnOutside';

/**
 * "Columns" button + dropdown panel for toggling per-column
 * visibility. Reads the table via context; returns `null` when
 * `enableHiding` is off so pages can mount the component
 * unconditionally and have it disappear when the feature is
 * disabled in the settings panel.
 *
 * The dropdown panel itself lives in `<ColumnVisibilityList>`; the
 * outside-click + Escape dismiss logic lives in
 * `useDismissOnOutside`, both reusable for any other in-flow
 * dropdown.
 */
export const DataGridColumnVisibility = () => {
	const { table } = useDataGridContext();
	const { isOpen, toggle, wrapperRef } = useDismissOnOutside<HTMLDivElement>();

	if (!table.options.enableHiding) return null;

	const hiddenCount = table.getAllLeafColumns().filter((c) => !c.getIsVisible()).length;

	return (
		<div ref={wrapperRef} className='relative inline-flex'>
			<button
				type='button'
				onClick={toggle}
				aria-label='Toggle column visibility'
				aria-expanded={isOpen}
				className={cn(
					'inline-flex items-center gap-1.5 rounded border border-gray-300 px-2 py-1 text-sm text-gray-700 transition-colors hover:bg-gray-50',
					isOpen && 'bg-gray-100',
				)}
			>
				<Columns3 className='size-4' />
				<span>Columns</span>
				{hiddenCount > 0 && (
					<span className='rounded bg-gray-900 px-1.5 py-0.5 text-xs font-medium text-white'>{hiddenCount}</span>
				)}
			</button>
			{isOpen && <ColumnVisibilityList table={table} />}
		</div>
	);
};
