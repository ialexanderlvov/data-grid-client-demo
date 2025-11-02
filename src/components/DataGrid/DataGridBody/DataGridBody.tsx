'use no memo';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { BodyRowList } from './BodyRowList';
import { VirtualizedBodyRowList } from './VirtualizedBodyRowList';
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation';
import { useReachBottomNotifier } from './hooks/useReachBottomNotifier';
import { useScrollPaddingTop } from './hooks/useScrollPaddingTop';
import { useVirtualRows } from './hooks/useVirtualRows';
import { useVisibleRowRangeNotifier } from './hooks/useVisibleRowRangeNotifier';

import type { DataGridBodyProps } from './DataGridBody.props';
import type { PerRowStateSnapshot } from './deriveBodyRowProps';

/**
 * Body slot of the grid: renders the row list (virtualized or flat),
 * wires up row virtualization, reach-bottom notifications, visible-range
 * notifications, and keyboard navigation. Reads every input from
 * `DataGridContext` — the only prop it accepts is `className`, used
 * for layout tweaks at the consumer level.
 */
export const DataGridBody = ({ className, ...props }: DataGridBodyProps) => {
	const {
		table,
		scrollContainer,
		headerContainer,
		virtualization,
		columnPinning,
		columnVisibility,
		columnOrder,
		rowSelection,
		expanded,
		grouping,
		groupedColumnMode,
		editingCell,
		setEditingCell,
		enableEditing,
		focusedCell,
		setFocusedCell,
		navMode,
		setNavMode,
		enableKeyboardNavigation,
	} = useDataGridContext();

	useScrollPaddingTop(scrollContainer, headerContainer);

	const {
		enableRowVirtualization,
		estimateRowHeight,
		rowOverscan,
		enableDynamicRowHeights,
		onVisibleRowRangeChange,
		onReachBottom,
		reachBottomThreshold,
		reachBottomEnabled,
	} = virtualization;
	const rows = table.getRowModel().rows;

	const virtualizer = useVirtualRows({
		enabled: enableRowVirtualization,
		rowCount: rows.length,
		scrollContainer,
		estimateRowHeight,
		overscan: rowOverscan,
	});
	const virtualItems = virtualizer.getVirtualItems();

	useReachBottomNotifier({
		scrollContainer,
		onReachBottom,
		threshold: reachBottomThreshold,
		enabled: reachBottomEnabled && Boolean(onReachBottom),
	});

	// Keyboard navigation lives here next to the virtualizer because the
	// hook needs both the row list (for index math) and the virtualizer
	// (to call `scrollToIndex` when focus moves outside the mounted
	// window). The feature flags forwarded here gate Enter / Space —
	// pressing Space with `enableRowSelection` off, for example, is a
	// no-op rather than swallowing the keystroke silently.
	useKeyboardNavigation({
		enabled: enableKeyboardNavigation,
		table,
		rows,
		scrollContainer,
		virtualizer: enableRowVirtualization ? virtualizer : null,
		focusedCell,
		setFocusedCell,
		navMode,
		setNavMode,
		editingCell,
		setEditingCell,
		enableRowSelection: table.options.enableRowSelection === true,
		enableExpanding: table.options.enableExpanding === true,
		enableEditing,
	});

	useVisibleRowRangeNotifier(
		virtualItems[0]?.index ?? -1,
		virtualItems[virtualItems.length - 1]?.index ?? -1,
		onVisibleRowRangeChange,
	);

	const perRowState: PerRowStateSnapshot = {
		columnPinning,
		columnVisibility,
		columnOrder,
		rowSelection,
		expanded,
		grouping,
		groupedColumnMode,
		editingCell,
		setEditingCell,
		enableEditing,
		focusedCell,
		navMode,
	};

	const bodyClassName = cn('flex min-w-max flex-col', className);

	return (
		<div data-slot='data-grid-body' role='rowgroup' className={bodyClassName} {...props}>
			{enableRowVirtualization ? (
				<VirtualizedBodyRowList
					rows={rows}
					virtualItems={virtualItems}
					totalSize={virtualizer.getTotalSize()}
					measureElement={virtualizer.measureElement}
					enableDynamicRowHeights={enableDynamicRowHeights}
					perRowState={perRowState}
				/>
			) : (
				<BodyRowList rows={rows} perRowState={perRowState} />
			)}
		</div>
	);
};
