'use no memo';

import { useMemo } from 'react';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { Folder, FolderOpen, Layers, ListChecks } from 'lucide-react';

import { cn } from '../../../utils/cn';
import { DataGrid } from '../../../components/DataGrid/DataGrid/DataGrid';
import { useDataGrid } from '../../../components/DataGrid/DataGrid/hooks/useDataGrid';
import { DataGridRoot } from '../../../components/DataGrid/DataGridRoot/DataGridRoot';
import { DataGridHeader } from '../../../components/DataGrid/DataGridHeader/DataGridHeader';
import { DataGridBody } from '../../../components/DataGrid/DataGridBody/DataGridBody';
import { RowExpandToggle } from '../../../components/DataGrid/DataGridExpanding/RowExpandToggle';
import { useDataGridSettingsRequired } from '../../../components/DataGridSettings/DataGridSettingsContext';

// Synthetic hierarchy: projects → epics → tasks. Each level adds depth so
// the indent demo is obvious. ~40 leaves when fully expanded — small enough
// to keep the demo focused but large enough to fill the viewport.
type TreeRow = {
	id: string;
	name: string;
	kind: 'project' | 'epic' | 'task';
	status: string;
	assignee?: string;
	storyPoints?: number;
	dueDate?: string;
	children?: TreeRow[];
};

const TREE_DATA: TreeRow[] = [
	{
		id: 'p1',
		name: 'Migration to TypeScript 5.5',
		kind: 'project',
		status: 'active',
		children: [
			{
				id: 'p1-e1',
				name: 'Backend services',
				kind: 'epic',
				status: 'in-progress',
				storyPoints: 13,
				children: [
					{
						id: 'p1-e1-t1',
						name: 'Upgrade tsc binary',
						kind: 'task',
						status: 'done',
						assignee: 'Maria',
						storyPoints: 2,
						dueDate: '2026-05-12',
					},
					{
						id: 'p1-e1-t2',
						name: 'Fix orval-generated types',
						kind: 'task',
						status: 'in-progress',
						assignee: 'Alex',
						storyPoints: 5,
						dueDate: '2026-05-20',
					},
					{
						id: 'p1-e1-t3',
						name: 'Migrate axios client',
						kind: 'task',
						status: 'review',
						assignee: 'Jin',
						storyPoints: 3,
						dueDate: '2026-05-22',
					},
					{
						id: 'p1-e1-t4',
						name: 'Drop legacy @ts-ignore',
						kind: 'task',
						status: 'todo',
						assignee: 'Maria',
						storyPoints: 3,
						dueDate: '2026-05-28',
					},
				],
			},
			{
				id: 'p1-e2',
				name: 'Frontend grid',
				kind: 'epic',
				status: 'in-progress',
				storyPoints: 21,
				children: [
					{
						id: 'p1-e2-t1',
						name: 'Tighten ColumnDef generics',
						kind: 'task',
						status: 'in-progress',
						assignee: 'Sam',
						storyPoints: 8,
						dueDate: '2026-05-30',
					},
					{
						id: 'p1-e2-t2',
						name: 'Strict mode for entity registry',
						kind: 'task',
						status: 'todo',
						assignee: 'Sam',
						storyPoints: 5,
					},
					{
						id: 'p1-e2-t3',
						name: 'Verify orval models',
						kind: 'task',
						status: 'todo',
						assignee: 'Alex',
						storyPoints: 8,
					},
				],
			},
		],
	},
	{
		id: 'p2',
		name: 'Customer dashboard redesign',
		kind: 'project',
		status: 'active',
		children: [
			{
				id: 'p2-e1',
				name: 'Design system tokens',
				kind: 'epic',
				status: 'done',
				storyPoints: 8,
				children: [
					{
						id: 'p2-e1-t1',
						name: 'Color palette refresh',
						kind: 'task',
						status: 'done',
						assignee: 'Lena',
						storyPoints: 3,
					},
					{ id: 'p2-e1-t2', name: 'Typography scale', kind: 'task', status: 'done', assignee: 'Lena', storyPoints: 2 },
					{ id: 'p2-e1-t3', name: 'Elevation tokens', kind: 'task', status: 'done', assignee: 'Lena', storyPoints: 3 },
				],
			},
			{
				id: 'p2-e2',
				name: 'Charts',
				kind: 'epic',
				status: 'in-progress',
				storyPoints: 13,
				children: [
					{
						id: 'p2-e2-t1',
						name: 'Line chart component',
						kind: 'task',
						status: 'in-progress',
						assignee: 'Yuki',
						storyPoints: 5,
					},
					{
						id: 'p2-e2-t2',
						name: 'Stacked bar component',
						kind: 'task',
						status: 'todo',
						assignee: 'Yuki',
						storyPoints: 5,
					},
					{
						id: 'p2-e2-t3',
						name: 'Time-range picker',
						kind: 'task',
						status: 'review',
						assignee: 'Marco',
						storyPoints: 3,
					},
				],
			},
			{
				id: 'p2-e3',
				name: 'KPI cards',
				kind: 'epic',
				status: 'todo',
				storyPoints: 5,
				children: [
					{ id: 'p2-e3-t1', name: 'Skeleton state', kind: 'task', status: 'todo', assignee: 'Marco', storyPoints: 2 },
					{ id: 'p2-e3-t2', name: 'Delta indicator', kind: 'task', status: 'todo', assignee: 'Marco', storyPoints: 3 },
				],
			},
		],
	},
	{
		id: 'p3',
		name: 'Billing v2',
		kind: 'project',
		status: 'planning',
		children: [
			{
				id: 'p3-e1',
				name: 'Subscription model',
				kind: 'epic',
				status: 'todo',
				storyPoints: 21,
				children: [
					{
						id: 'p3-e1-t1',
						name: 'Plan switching flow',
						kind: 'task',
						status: 'todo',
						assignee: 'Priya',
						storyPoints: 8,
					},
					{ id: 'p3-e1-t2', name: 'Proration calc', kind: 'task', status: 'todo', assignee: 'Priya', storyPoints: 13 },
				],
			},
			{
				id: 'p3-e2',
				name: 'Invoice rendering',
				kind: 'epic',
				status: 'todo',
				storyPoints: 8,
				children: [
					{ id: 'p3-e2-t1', name: 'PDF template', kind: 'task', status: 'todo', assignee: 'Tom', storyPoints: 5 },
					{ id: 'p3-e2-t2', name: 'Localization', kind: 'task', status: 'todo', assignee: 'Tom', storyPoints: 3 },
				],
			},
		],
	},
	{
		id: 'p4',
		name: 'Infra hardening',
		kind: 'project',
		status: 'active',
		children: [
			{
				id: 'p4-e1',
				name: 'K8s rollout strategy',
				kind: 'epic',
				status: 'in-progress',
				storyPoints: 13,
				children: [
					{
						id: 'p4-e1-t1',
						name: 'Canary deploys',
						kind: 'task',
						status: 'in-progress',
						assignee: 'Ravi',
						storyPoints: 8,
					},
					{
						id: 'p4-e1-t2',
						name: 'Blue/green switchover',
						kind: 'task',
						status: 'todo',
						assignee: 'Ravi',
						storyPoints: 5,
					},
				],
			},
			{
				id: 'p4-e2',
				name: 'Observability',
				kind: 'epic',
				status: 'in-progress',
				storyPoints: 8,
				children: [
					{
						id: 'p4-e2-t1',
						name: 'Tracing baseline',
						kind: 'task',
						status: 'review',
						assignee: 'Diana',
						storyPoints: 5,
					},
					{ id: 'p4-e2-t2', name: 'SLO dashboards', kind: 'task', status: 'todo', assignee: 'Diana', storyPoints: 3 },
				],
			},
		],
	},
];

const INDENT_PER_LEVEL = 20;

const kindIcon = (kind: TreeRow['kind'], expanded: boolean) => {
	if (kind === 'project') {
		return expanded ? <FolderOpen className='size-4 text-amber-600' /> : <Folder className='size-4 text-amber-600' />;
	}
	if (kind === 'epic') {
		return <Layers className='size-4 text-blue-600' />;
	}
	return <ListChecks className='size-4 text-gray-500' />;
};

const columns: ColumnDef<TreeRow>[] = [
	{
		id: 'name',
		accessorKey: 'name',
		header: 'Name',
		size: 360,
		cell: ({ row, getValue }) => (
			<div
				className='flex min-w-0 items-center gap-1.5'
				// `row.depth` is provided by TanStack once `getSubRows` is wired
				// — 0 for top-level parents, 1 for epics, 2 for tasks here.
				style={{ paddingLeft: `${row.depth * INDENT_PER_LEVEL}px` }}
			>
				{row.getCanExpand() ? (
					<RowExpandToggle row={row} />
				) : (
					// Placeholder to keep names aligned with parent rows' chevrons.
					<span aria-hidden className='size-6 shrink-0' />
				)}
				{kindIcon(row.original.kind, row.getIsExpanded())}
				<span className={cn('min-w-0 truncate', row.depth === 0 && 'font-semibold text-gray-900')}>
					{String(getValue() ?? '')}
				</span>
			</div>
		),
	},
	{ accessorKey: 'kind', header: 'Kind', size: 110 },
	{ accessorKey: 'status', header: 'Status', size: 130 },
	{ accessorKey: 'assignee', header: 'Assignee', size: 160 },
	{ accessorKey: 'storyPoints', header: 'SP', size: 80 },
	{ accessorKey: 'dueDate', header: 'Due', size: 140 },
];

export const TreeRowsDemo = () => {
	const { settings } = useDataGridSettingsRequired();

	// Wire `getSubRows` so TanStack flattens parent + children into
	// `getRowModel().rows`; the body iterates that flat list naturally.
	// `getRowCanExpand` only returns true for rows that actually *have*
	// children — overrides our library default of "every row can expand".
	const tableOptions = useMemo(
		() => ({
			getSubRows: (row: TreeRow) => row.children,
			getRowCanExpand: (row: Row<TreeRow>) => row.subRows.length > 0,
		}),
		[],
	);

	const grid = useDataGrid<TreeRow>({
		...settings,
		data: TREE_DATA,
		columns,
		options: tableOptions,
		enableExpanding: true,
		injectExpandColumn: false,
	});

	return (
		<div className='flex h-full flex-col gap-2 p-2'>
			<DataGrid<TreeRow> grid={grid}>
				<DataGridRoot>
					<DataGridHeader />
					<DataGridBody />
				</DataGridRoot>
			</DataGrid>
		</div>
	);
};
