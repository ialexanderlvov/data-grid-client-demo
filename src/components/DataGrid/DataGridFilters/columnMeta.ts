import type { RowData } from '@tanstack/react-table';

/**
 * Module augmentation that adds filter-related fields to TanStack's
 * `ColumnMeta`. Column defs can declare what kind of filter input
 * the per-column popover should render; the grid reads these fields
 * straight off `column.columnDef.meta` so consumers don't have to
 * wire the UI per column.
 */
declare module '@tanstack/react-table' {
	// `TData` / `TValue` parameters are required by the interface
	// signature; we don't reference them but they must stay in the
	// declaration.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	interface ColumnMeta<TData extends RowData, TValue> {
		/**
		 * Which input the column-filter popover should render.
		 * - `'text'` (default): a debounced text input.
		 * - `'range'`: two debounced number inputs (min / max). The
		 *   filter value becomes a `[min, max]` tuple — pair with
		 *   `filterFn: 'inNumberRange'` on the column def.
		 * - `'select'`: a native `<select>` with options from
		 *   `filterOptions`.
		 */
		filterVariant?: 'text' | 'range' | 'select';
		/** Options for the `'select'` filter variant. Required when
		 *  used. */
		filterOptions?: ReadonlyArray<{ value: string; label: string }>;
	}
}

export {};
