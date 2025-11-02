'use no memo';

import { memo } from 'react';
import { flexRender } from '@tanstack/react-table';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { DataGridColumnFilterPopover } from '../DataGridFilters/DataGridColumnFilterPopover';
import { areHeaderRowCellPropsEqual } from './areHeaderRowCellPropsEqual';
import { buildHeaderRowCellStyle } from './buildHeaderRowCellStyle';
import { HeaderGroupingToggle } from './HeaderGroupingToggle';
import { HeaderPinButtons } from './HeaderPinButtons';
import { HeaderResizeHandle } from './HeaderResizeHandle';
import { HeaderSortToggle } from './HeaderSortToggle';
import { useFitToWidthResizeHandler } from './hooks/useFitToWidthResizeHandler';

import type { DataGridHeaderRowCellProps } from './DataGridHeaderRowCell.props';

const DataGridHeaderRowCellImpl = ({
	header,
	pinned,
	sorted,
	filtered,
	groupedIndex,
	className,
	style,
	ref,
	dragHandle,
	...props
}: DataGridHeaderRowCellProps) => {
	const { table, fitToWidth } = useDataGridContext();

	const canPin = header.column.getCanPin();
	const canSort = header.column.getCanSort();
	const canFilter = header.column.getCanFilter();
	const canGroup = header.column.getCanGroup();

	// In fit-to-width mode the last visible leaf column has no
	// right-hand neighbour to redistribute resize delta to, so its
	// resize handle is hidden. The previous columns keep their handle
	// because they can always borrow / give width to the column on
	// their right.
	const isLastLeafColumn = fitToWidth ? table.getVisibleLeafColumns().at(-1)?.id === header.column.id : false;
	const canResize = header.column.getCanResize() && !isLastLeafColumn;
	const fitToWidthResizeHandler = useFitToWidthResizeHandler(header);
	const resizeHandler = fitToWidth ? fitToWidthResizeHandler : header.getResizeHandler();

	const headerContent = header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext());

	return (
		<div
			ref={ref}
			data-slot='data-grid-header-row-cell'
			role='columnheader'
			data-pinned={pinned || undefined}
			style={buildHeaderRowCellStyle({
				headerId: header.id,
				columnId: header.column.id,
				pinned: pinned ?? false,
				externalStyle: style,
			})}
			className={cn(
				'group flex shrink-0 items-center border-r border-gray-200 bg-gray-50 px-3 py-2 font-medium text-gray-700 select-none last:border-r-0',
				className,
			)}
			{...props}
		>
			{dragHandle}
			{canSort ? (
				<HeaderSortToggle header={header} sorted={sorted ?? false}>
					{headerContent}
				</HeaderSortToggle>
			) : (
				<span className='min-w-0 flex-1 truncate'>{headerContent}</span>
			)}
			{canGroup && <HeaderGroupingToggle header={header} groupedIndex={groupedIndex ?? false} />}
			{canFilter && <DataGridColumnFilterPopover column={header.column} filtered={filtered} />}
			{canPin && <HeaderPinButtons column={header.column} pinned={pinned ?? false} />}
			{canResize && resizeHandler && (
				<HeaderResizeHandle onResizeStart={resizeHandler} onResetSize={() => header.column.resetSize()} />
			)}
		</div>
	);
};

export const DataGridHeaderRowCell = memo(DataGridHeaderRowCellImpl, areHeaderRowCellPropsEqual);
