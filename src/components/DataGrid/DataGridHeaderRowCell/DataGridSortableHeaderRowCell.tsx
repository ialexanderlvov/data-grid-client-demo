'use no memo';

import { useSortable } from '@dnd-kit/sortable';
import { GripVertical } from 'lucide-react';
import { type CSSProperties, useMemo } from 'react';

import { DataGridHeaderRowCell } from './DataGridHeaderRowCell';
import type { DataGridHeaderRowCellProps } from './DataGridHeaderRowCell.props';

/**
 * Tell dnd-kit not to play its FLIP animation. `writeDragVars` already
 * shifts non-active columns via CSS-variable transforms; layering
 * dnd-kit's animation on top fights with that and produces visible
 * jitter.
 */
const ANIMATE_LAYOUT_CHANGES = () => false;

/**
 * Constant inline style that the header cell reads at render time.
 * The `var(...)` lookups resolve to `none` / `1` / `auto` when no drag
 * is active, so the cell behaves normally. Header and body cells read
 * the same `--col-{id}-drag-*` variables, so the active column moves,
 * dims, and elevates as one unit across the table.
 *
 * Why this matters: `useSortable` would re-emit `transform` /
 * `transition` on every pointer event, which would force the entire
 * header row to re-render at the browser's input rate. We discard
 * dnd-kit's transform and let `writeDragVars` drive everything from a
 * single rAF-coalesced writer instead.
 */
const buildDragStyle = (id: string): CSSProperties => ({
	transform: `var(--col-${id}-drag-transform, none)`,
	transition: `var(--col-${id}-drag-transition, none)`,
	opacity: `var(--col-${id}-drag-opacity, 1)` as unknown as number,
	// `drag-z` (10 during drag) wins over the column's `pinned-z`;
	// otherwise the existing `pinned-z` fallback takes over.
	zIndex: `var(--col-${id}-drag-z, var(--col-${id}-pinned-z, auto))` as unknown as number,
});

/**
 * Sortable variant of `<DataGridHeaderRowCell>`. Wraps the plain cell
 * with `useSortable` so dnd-kit treats it as a drag source + drop
 * target, and injects the grip-handle button into the cell's
 * `dragHandle` slot.
 *
 * Pinned columns are explicitly opted out via `disabled: true`. That
 * blocks them from being either a source or a target, so dragged
 * columns can't be dropped onto pinned slots and pinned columns can't
 * be reordered themselves.
 */
export const DataGridSortableHeaderRowCell = (props: DataGridHeaderRowCellProps) => {
	const id = props.header.column.id;
	const isPinned = !!props.pinned;
	const { setNodeRef, attributes, listeners } = useSortable({
		id,
		disabled: isPinned,
		animateLayoutChanges: ANIMATE_LAYOUT_CHANGES,
	});

	const style = useMemo<CSSProperties>(() => ({ ...props.style, ...buildDragStyle(id) }), [id, props.style]);

	const dragHandle = useMemo(
		() =>
			isPinned ? null : (
				<button
					type='button'
					aria-label='Drag column'
					{...attributes}
					{...listeners}
					className='mr-1 inline-flex size-4 cursor-grab items-center justify-center text-gray-400 opacity-0 hover:text-gray-700 group-hover:opacity-100 active:cursor-grabbing'
				>
					<GripVertical className='size-3.5' />
				</button>
			),
		[isPinned, attributes, listeners],
	);

	return <DataGridHeaderRowCell {...props} ref={setNodeRef} style={style} dragHandle={dragHandle} />;
};
