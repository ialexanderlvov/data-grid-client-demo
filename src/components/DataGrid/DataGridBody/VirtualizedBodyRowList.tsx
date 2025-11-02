'use no memo';

import { type CSSProperties } from 'react';
import type { Row } from '@tanstack/react-table';
import type { VirtualItem, Virtualizer } from '@tanstack/react-virtual';

import { DataGridBodyRow } from '../DataGridBodyRow/DataGridBodyRow';
import { deriveBodyRowProps, type PerRowStateSnapshot } from './deriveBodyRowProps';

type Props = {
	rows: Row<unknown>[];
	virtualItems: VirtualItem[];
	totalSize: number;
	measureElement: Virtualizer<Element, Element>['measureElement'];
	enableDynamicRowHeights: boolean;
	perRowState: PerRowStateSnapshot;
};

/**
 * Build the per-item positioning wrapper style. The wrapper carries the
 * only state that changes per scroll tick (`top` / `height`) — React just
 * updates its `style` attribute and never walks into the memoized
 * `<DataGridBodyRow>` underneath.
 *
 * Implementation notes:
 * - `top` rather than `transform: translateY`. A `transform` on an
 *   ancestor establishes a containing block for descendants and breaks
 *   `position: sticky` on the pinned cells inside the row in WebKit /
 *   Chromium.
 * - In static-height mode we set `height` + `contain: paint`. `contain`
 *   clips overflowing content visually without turning this element
 *   into a scroll container. `overflow: hidden` would do that and break
 *   `position: sticky` (sticky's nearest-scroll-ancestor would resolve
 *   to this wrapper instead of `DataGridScrollArea`).
 */
const buildVirtualWrapperStyle = (item: VirtualItem, enableDynamicRowHeights: boolean): CSSProperties => {
	const style: CSSProperties = {
		position: 'absolute',
		top: item.start,
		left: 0,
		width: '100%',
	};
	if (!enableDynamicRowHeights) {
		style.height = item.size;
		style.contain = 'paint';
	}
	return style;
};

/**
 * Virtualized row list. Renders a positioning ancestor with explicit
 * `height` / `width` (the width reads `--table-total-size`, written
 * imperatively by `useColumnSizingVars` so this component doesn't
 * re-run on column resize), then a per-item wrapper that absolutely
 * positions the row at `item.start`. The memoized `<DataGridBodyRow>`
 * underneath skips re-render whenever its own props haven't changed.
 *
 * When `enableDynamicRowHeights` is on, each wrapper receives the
 * virtualizer's `measureElement` ref so heights are re-measured as
 * content grows / shrinks.
 */
export const VirtualizedBodyRowList = ({
	rows,
	virtualItems,
	totalSize,
	measureElement,
	enableDynamicRowHeights,
	perRowState,
}: Props) => (
	<div
		style={{
			position: 'relative',
			height: totalSize,
			width: 'calc(var(--table-total-size) * 1px)',
		}}
	>
		{virtualItems.map((item) => {
			const row = rows[item.index];
			return (
				<div
					key={row.id}
					ref={enableDynamicRowHeights ? measureElement : undefined}
					data-index={item.index}
					style={buildVirtualWrapperStyle(item, enableDynamicRowHeights)}
				>
					<DataGridBodyRow {...deriveBodyRowProps(row, perRowState)} />
				</div>
			);
		})}
	</div>
);
