import type { ColumnDef, RowData, TableOptions } from '@tanstack/react-table';

import { EXPAND_COLUMN_ID, expandColumn } from '../../DataGridExpanding/expandColumn';
import { SELECT_COLUMN_ID, selectColumn } from '../../DataGridRowSelection/selectColumn';

/**
 * Whether the auto-injected select-checkbox column should be prepended.
 * Reads `options.enableRowSelection` and treats anything truthy (a
 * boolean `true`, a per-row predicate, etc.) as "yes". A precondition
 * check, not a state query — the result feeds into `prependSystemColumns`
 * and `withSystemColumnPinning`.
 */
export const shouldInjectSelectColumn = <TData>(options?: Partial<TableOptions<TData>>): boolean =>
	options?.enableRowSelection !== undefined && options.enableRowSelection !== false;

/**
 * Whether the auto-injected expand-toggle column should be prepended.
 * `true` when expansion is on AND the consumer hasn't opted out via
 * `injectExpandColumn: false`. Opting out does NOT disable expansion
 * itself — the expand machinery still wires up state + APIs, and the
 * consumer places the toggle inside one of their own column cells (the
 * exported `<RowExpandToggle row={row} />` is the ergonomic option).
 */
export const shouldInjectExpandColumn = <TData>(
	options: Partial<TableOptions<TData>> | undefined,
	injectExpandColumn: boolean,
): boolean => options?.enableExpanding === true && injectExpandColumn;

/**
 * Prepend the system-managed columns to the consumer's columns. Order
 * is intentional: expand toggle goes furthest left, then the select
 * checkbox, then user columns. Each system column carries a reserved
 * id (`__expand` / `__select`) so the header row, the DnD pipeline,
 * and the visibility menu can recognise and skip them.
 */
export const prependSystemColumns = <TData extends RowData>(
	columns: ColumnDef<TData>[],
	includeSelect: boolean,
	includeExpand: boolean,
): ColumnDef<TData>[] => {
	let next = columns;
	if (includeSelect) next = [selectColumn as ColumnDef<TData>, ...next];
	if (includeExpand) next = [expandColumn as ColumnDef<TData>, ...next];
	return next;
};

/**
 * Pin the system-managed columns to the left of whatever pinning the
 * consumer supplied via `initialState.columnPinning`. The visual order
 * inside the returned `left` array mirrors the prepend order from
 * `prependSystemColumns`, so the expand toggle always sits left of the
 * select checkbox.
 *
 * Returns the input `initialState` reference unchanged when no system
 * column is being injected, so a downstream `useMemo` keyed on this
 * result can skip recomputation.
 */
export const withSystemColumnPinning = <TData>(
	initialState: Partial<TableOptions<TData>>['initialState'] | undefined,
	includeSelect: boolean,
	includeExpand: boolean,
): Partial<TableOptions<TData>>['initialState'] | undefined => {
	if (!includeSelect && !includeExpand) return initialState;
	const existingLeft = initialState?.columnPinning?.left ?? [];
	const systemLeft: string[] = [];
	if (includeExpand && !existingLeft.includes(EXPAND_COLUMN_ID)) systemLeft.push(EXPAND_COLUMN_ID);
	if (includeSelect && !existingLeft.includes(SELECT_COLUMN_ID)) systemLeft.push(SELECT_COLUMN_ID);
	return {
		...initialState,
		columnPinning: {
			right: initialState?.columnPinning?.right ?? [],
			left: [...systemLeft, ...existingLeft],
		},
	};
};
