'use no memo';

import type { Column, Table } from '@tanstack/react-table';

import { cn } from '../../../utils/cn';

type Props = {
	table: Table<unknown>;
};

/**
 * Pick a readable label for a column. `columnDef.header` can be a
 * string, a React element, or a render function — only string
 * headers are used as labels here; everything else falls back to
 * the column id to keep the dropdown text accessible.
 */
const getColumnLabel = (column: Column<unknown, unknown>): string => {
	const headerDef = column.columnDef.header;
	return typeof headerDef === 'string' && headerDef.length > 0 ? headerDef : column.id;
};

/**
 * Dropdown panel content for column visibility: a "Toggle all" row
 * plus one checkbox per leaf column. Visibility itself lives in
 * TanStack's `columnVisibility` slice — `column.toggleVisibility()`
 * updates it, and the grid's column widths / sticky offsets /
 * fit-to-width all consume the filtered `getVisibleLeafColumns()`,
 * so hiding a column collapses the layout naturally.
 */
export const ColumnVisibilityList = ({ table }: Props) => {
	const leafColumns = table.getAllLeafColumns();
	return (
		<div className='absolute top-full left-0 z-50 mt-1 flex max-h-[calc(100vh-4rem)] w-64 flex-col overflow-y-auto rounded-md border border-gray-200 bg-white p-2 shadow-lg'>
			<label className='flex cursor-pointer items-center gap-2 rounded border-b border-gray-200 px-2 py-1.5 hover:bg-gray-50'>
				<input
					type='checkbox'
					checked={table.getIsAllColumnsVisible()}
					onChange={table.getToggleAllColumnsVisibilityHandler()}
					className='size-4 accent-gray-900'
				/>
				<span className='text-sm font-medium text-gray-900'>Toggle all</span>
			</label>
			{leafColumns.map((column) => {
				const disabled = !column.getCanHide();
				return (
					<label
						key={column.id}
						className={cn(
							'flex items-center gap-2 rounded px-2 py-1.5',
							disabled ? 'cursor-not-allowed text-gray-400' : 'cursor-pointer hover:bg-gray-50',
						)}
					>
						<input
							type='checkbox'
							checked={column.getIsVisible()}
							disabled={disabled}
							onChange={column.getToggleVisibilityHandler()}
							className='size-4 accent-gray-900'
						/>
						<span className='text-sm'>{getColumnLabel(column)}</span>
					</label>
				);
			})}
		</div>
	);
};
