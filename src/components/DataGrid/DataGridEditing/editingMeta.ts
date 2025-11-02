import type { RowData } from '@tanstack/react-table';

/**
 * Module augmentation for editing-related TanStack metadata. Adds:
 *
 * - `ColumnMeta.editVariant` + `ColumnMeta.editOptions` — let
 *   column defs declare what input the editable cell should render.
 * - `TableMeta.updateData` — a single callback the grid invokes when
 *   any editable cell commits a new value.
 *
 * Kept in its own file (separate from `DataGridFilters/columnMeta`)
 * so each concern lives next to its UI.
 */
declare module '@tanstack/react-table' {
	// `TData` / `TValue` parameters are required by the interface
	// signature; we don't reference them but they must stay in the
	// declaration.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	interface ColumnMeta<TData extends RowData, TValue> {
		/**
		 * Which input the editable cell should render when the user
		 * clicks in to edit.
		 * - `'text'`: single-line `<input>`.
		 * - `'number'`: `<input type='number'>`. Commits the value
		 *   as `Number(value)` (or `null` for an empty input).
		 * - `'select'`: native `<select>` populated from
		 *   `editOptions`.
		 * Omit this field to make the column read-only even when
		 * `enableEditing` is on at the table level.
		 */
		editVariant?: 'text' | 'number' | 'select';
		/** Options for the `'select'` edit variant. Required when
		 *  the variant is set. */
		editOptions?: ReadonlyArray<{ value: string; label: string }>;
	}

	// `TData` parameter is required by the interface signature.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	interface TableMeta<TData extends RowData> {
		/**
		 * Called by the grid when any editable cell commits a new
		 * value (Enter / blur for text + number, change for
		 * select). The grid passes the row id, the column id, and
		 * the raw input value; the consumer owns the optimistic
		 * update of `data` and any network mutation (typically a
		 * `PATCH /api/{resource}/{id}` from a React Query
		 * `useMutation`).
		 */
		updateData?: (rowId: string, columnId: string, value: unknown) => void | Promise<void>;
	}
}

export {};
