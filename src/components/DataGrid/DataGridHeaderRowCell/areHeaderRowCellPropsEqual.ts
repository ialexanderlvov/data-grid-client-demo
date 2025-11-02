import type { DataGridHeaderRowCellProps } from './DataGridHeaderRowCell.props';

/**
 * Memo comparator for `<DataGridHeaderRowCell>`. The `header`
 * reference is stable across scroll / resize ticks (TanStack only
 * rebuilds it when the column list itself changes), and column widths
 * reach the DOM via CSS variables on the scroll container — so the
 * cell can short-circuit safely on parent re-renders.
 *
 * Comparator dependencies:
 * - `header`: column added / removed / reordered.
 * - `pinned`: pin button cluster swaps variants.
 * - `sorted`: sort indicator switches asc / desc / off.
 * - `filtered`: filter icon swaps to its active style.
 * - `groupedIndex`: group badge updates its position label.
 * - `className` / `style` / `ref` / `dragHandle`: pass-through props
 *   the sortable variant feeds in (dnd-kit attaches the drag
 *   transform via `style`, the node ref via `ref`, and the grip
 *   handle via `dragHandle`).
 */
export const areHeaderRowCellPropsEqual = (prev: DataGridHeaderRowCellProps, next: DataGridHeaderRowCellProps) =>
	prev.header === next.header &&
	prev.pinned === next.pinned &&
	prev.sorted === next.sorted &&
	prev.filtered === next.filtered &&
	prev.groupedIndex === next.groupedIndex &&
	prev.className === next.className &&
	prev.style === next.style &&
	prev.ref === next.ref &&
	prev.dragHandle === next.dragHandle;
