'use no memo';

import { type Column } from '@tanstack/react-table';
import { Filter, X } from 'lucide-react';
import { type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '../../../utils/cn';
import { useAnchoredPopover } from './hooks/useAnchoredPopover';
import { RangeFilterInput } from './variants/RangeFilterInput';
import { SelectFilterInput } from './variants/SelectFilterInput';
import { TextFilterInput } from './variants/TextFilterInput';

import './columnMeta';

type Props = {
	column: Column<unknown, unknown>;
	/** Whether this column currently has a filter value applied.
	 *  Passed as a prop (rather than read off the column) so the
	 *  icon's active state participates in the header cell's memo
	 *  comparator and the styling updates as soon as the filter
	 *  flips on or off. */
	filtered?: boolean;
};

/** Pick the input control to render based on `meta.filterVariant`.
 *  Falls back to text for any unrecognised value. */
const renderVariantInput = (column: Column<unknown, unknown>) => {
	const { filterVariant = 'text' } = column.columnDef.meta ?? {};
	if (filterVariant === 'range') return <RangeFilterInput column={column} />;
	if (filterVariant === 'select') return <SelectFilterInput column={column} />;
	return <TextFilterInput column={column} />;
};

/**
 * Trigger button + portalled popover for a single column's filter.
 * Open / close, outside-click dismissal, and Escape handling live in
 * `useAnchoredPopover`; the actual input control is picked per
 * `meta.filterVariant` via `renderVariantInput`.
 *
 * The header cell just renders this component — no further plumbing
 * is required from the consumer.
 */
export const DataGridColumnFilterPopover = ({ column, filtered }: Props) => {
	const { isOpen, toggle, triggerRef, contentRef, position } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>();

	const popoverStyle: CSSProperties = position
		? { position: 'fixed', top: position.top, left: position.left, zIndex: 100 }
		: { display: 'none' };

	return (
		<>
			<button
				ref={triggerRef}
				type='button'
				onClick={(event) => {
					event.stopPropagation();
					toggle();
				}}
				aria-label={filtered ? 'Edit filter' : 'Filter column'}
				aria-expanded={isOpen}
				title={filtered ? 'Edit filter' : 'Filter column'}
				// Active filter: keep icon visible + tinted; inactive: faded,
				// shows on hover like the other header affordances.
				className={cn(
					'inline-flex size-5 shrink-0 items-center justify-center rounded transition-opacity',
					filtered
						? 'text-blue-600 opacity-100 hover:bg-blue-50'
						: 'text-gray-400 opacity-0 hover:bg-gray-200 hover:text-gray-700 group-hover:opacity-100',
					isOpen && 'opacity-100',
				)}
			>
				<Filter className='size-3.5' />
			</button>
			{isOpen &&
				createPortal(
					<div
						ref={contentRef}
						role='dialog'
						aria-label='Column filter'
						style={popoverStyle}
						className='w-56 rounded-md border border-gray-200 bg-white p-3 shadow-lg'
					>
						<div className='mb-2 flex items-center justify-between gap-2'>
							<span className='text-xs font-semibold tracking-wide text-gray-500 uppercase'>Filter</span>
							{filtered && (
								<button
									type='button'
									onClick={() => column.setFilterValue(undefined)}
									className='inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-gray-600 hover:bg-gray-100'
								>
									<X className='size-3' /> Clear
								</button>
							)}
						</div>
						{renderVariantInput(column)}
					</div>,
					document.body,
				)}
		</>
	);
};
