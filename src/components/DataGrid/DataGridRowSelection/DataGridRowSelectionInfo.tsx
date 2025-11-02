'use no memo';

import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';

/**
 * Status pill that mirrors `rowSelection` state for consumers that
 * want to surface a "N of M selected" indicator next to a bulk-action
 * toolbar. Returns `null` when row selection is disabled so the
 * component can be mounted unconditionally and hide itself when the
 * feature is off.
 *
 * Re-renders only when selection changes, because `rowSelection`
 * sits in the context value's memo deps.
 */
export const DataGridRowSelectionInfo = () => {
	const { table } = useDataGridContext();
	if (!table.options.enableRowSelection) return null;
	const selectedCount = Object.keys(table.getState().rowSelection).length;
	const totalCount = table.getCoreRowModel().rows.length;
	if (selectedCount === 0) {
		return <span className='text-sm text-gray-500'>None selected</span>;
	}
	return (
		<span className='text-sm text-gray-700'>
			<span className='font-medium'>{selectedCount}</span>
			<span className='text-gray-500'> of {totalCount} selected</span>
		</span>
	);
};
