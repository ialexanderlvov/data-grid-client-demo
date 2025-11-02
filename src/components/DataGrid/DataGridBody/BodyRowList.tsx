'use no memo';

import type { Row } from '@tanstack/react-table';

import { DataGridBodyRow } from '../DataGridBodyRow/DataGridBodyRow';
import { deriveBodyRowProps, type PerRowStateSnapshot } from './deriveBodyRowProps';

type Props = {
	rows: Row<unknown>[];
	perRowState: PerRowStateSnapshot;
};

/**
 * Flat (non-virtualized) row list. Renders every row in `rows` as a
 * `<DataGridBodyRow>` with no positioning wrapper — natural document
 * flow handles layout. Used when `enableRowVirtualization` is `false`;
 * `VirtualizedBodyRowList` is the analogue for the virtualized path.
 */
export const BodyRowList = ({ rows, perRowState }: Props) => (
	<>
		{rows.map((row) => (
			<DataGridBodyRow key={row.id} {...deriveBodyRowProps(row, perRowState)} />
		))}
	</>
);
