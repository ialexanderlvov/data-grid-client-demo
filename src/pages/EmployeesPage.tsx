import { useCallback, useMemo } from 'react';
import { type ColumnDef, type TableOptions } from '@tanstack/react-table';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
	getGetApiEmployeesQueryKey,
	patchApiEmployeesId,
	useGetApiEmployees,
} from '../api/generated/employees/employees';
import type { Employees } from '../api/generated/model/employees';
import type { GetApiEmployees200 } from '../api/generated/model/getApiEmployees200';

import { DataGrid } from '../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../components/DataGrid/DataGridBody/DataGridBody';
import { DataGridColumnVisibility } from '../components/DataGrid/DataGridColumnVisibility/DataGridColumnVisibility';
import { DataGridGlobalFilter } from '../components/DataGrid/DataGridFilters/DataGridGlobalFilter';
import { DataGridRowSelectionInfo } from '../components/DataGrid/DataGridRowSelection/DataGridRowSelectionInfo';
import { useDataGridSettingsRequired } from '../components/DataGridSettings/DataGridSettingsContext';
// Bring the module augmentation into scope so `meta.editVariant`/`meta.editOptions`
// and `TableMeta.updateData` typecheck below.
import '../components/DataGrid/DataGridEditing/editingMeta';

const DEPARTMENT_OPTIONS = [
	{ value: 'Engineering', label: 'Engineering' },
	{ value: 'Design', label: 'Design' },
	{ value: 'Marketing', label: 'Marketing' },
	{ value: 'Sales', label: 'Sales' },
	{ value: 'Support', label: 'Support' },
	{ value: 'Finance', label: 'Finance' },
	{ value: 'HR', label: 'HR' },
] as const;

const columns: ColumnDef<Employees>[] = [
	{
		accessorKey: 'fullName',
		header: 'Name',
		size: 200,
		enableHiding: false,
		meta: { editVariant: 'text' },
	},
	{ accessorKey: 'email', header: 'Email', size: 240, meta: { editVariant: 'text' } },
	{
		accessorKey: 'department',
		header: 'Department',
		meta: {
			filterVariant: 'select',
			filterOptions: [...DEPARTMENT_OPTIONS],
			editVariant: 'select',
			editOptions: [...DEPARTMENT_OPTIONS],
		},
	},
	{ accessorKey: 'position', header: 'Position', size: 200, meta: { editVariant: 'text' } },
	{ accessorKey: 'city', header: 'City', meta: { editVariant: 'text' } },
	{ accessorKey: 'country', header: 'Country', meta: { editVariant: 'text' } },
	{
		accessorKey: 'salary',
		header: 'Salary',
		meta: { filterVariant: 'range', editVariant: 'number' },
	},
	{ accessorKey: 'hireDate', header: 'Hire date' },
];

const QUERY_PARAMS = { page: 1, pageSize: 100 } as const;

export const EmployeesPage = () => {
	const { data, isLoading, error } = useGetApiEmployees(QUERY_PARAMS);
	const { settings } = useDataGridSettingsRequired();
	const queryClient = useQueryClient();
	const listQueryKey = useMemo(() => getGetApiEmployeesQueryKey(QUERY_PARAMS), []);

	const rows = useMemo(() => data?.items ?? [], [data?.items]);

	// Optimistic-update mutation: write the new value into the cache as soon
	// as the user commits the edit, fire the PATCH, and roll back on error.
	// We never invalidate on success — the server response is authoritative
	// for one row, so we splice it into the cached list instead of refetching.
	const patchMutation = useMutation({
		mutationFn: ({ id, body }: { id: string; body: Partial<Employees> }) => patchApiEmployeesId(id, body),
		onMutate: async ({ id, body }) => {
			await queryClient.cancelQueries({ queryKey: listQueryKey });
			const previous = queryClient.getQueryData<GetApiEmployees200>(listQueryKey);
			queryClient.setQueryData<GetApiEmployees200>(listQueryKey, (current) => {
				if (!current) return current;
				return {
					...current,
					items: current.items.map((row) => (row.id === id ? { ...row, ...body } : row)),
				};
			});
			return { previous };
		},
		onError: (_err, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(listQueryKey, context.previous);
			}
		},
		onSuccess: (updated, { id }) => {
			queryClient.setQueryData<GetApiEmployees200>(listQueryKey, (current) => {
				if (!current) return current;
				return {
					...current,
					items: current.items.map((row) => (row.id === id ? { ...row, ...updated } : row)),
				};
			});
		},
	});

	// `meta.updateData` is the bridge from cell-level commits to the server.
	// TanStack docs use this exact name; `DataGridBodyRowCell` calls it after
	// `EditableCellInput` saves. `rowId` here is the TanStack row id, which
	// equals `Employees.id` because the default `getRowId` reads `row.id`.
	const updateData = useCallback(
		(rowId: string, columnId: string, value: unknown) => {
			patchMutation.mutate({ id: rowId, body: { [columnId]: value } as Partial<Employees> });
		},
		[patchMutation],
	);

	const tableOptions = useMemo<Partial<TableOptions<Employees>>>(
		() => ({
			getRowId: (row) => row.id,
			meta: { updateData },
		}),
		[updateData],
	);

	const grid = useDataGrid<Employees>({ ...settings, data: rows, columns, options: tableOptions });

	if (isLoading) {
		return <div className='text-gray-500'>Loading…</div>;
	}
	if (error) {
		return <div className='text-red-600'>Failed to load employees</div>;
	}

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<Employees> grid={grid}>
				<div className='flex items-center gap-3'>
					<DataGridGlobalFilter />
					<DataGridColumnVisibility />
					<DataGridRowSelectionInfo />
				</div>
				<DataGridRoot>
					<DataGridHeader />
					<DataGridBody />
				</DataGridRoot>
			</DataGrid>
		</div>
	);
};
