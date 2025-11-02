// Side-effect import: brings the `editingMeta` module-augmentation of
// TanStack's `ColumnMeta` into scope so the `meta?.editVariant` lookup
// below resolves to the right type. Without it, `ColumnMeta` stays
// empty and the field widens to `any`.
import '../../../DataGridEditing/editingMeta';

import type { KeydownContext } from './types';

/**
 * Dispatch the keys shared between cell and row navigation modes.
 *
 * Bindings:
 * - `Enter` / `F2`: start editing the focused cell, or toggle the
 *   focused row's expansion when there's nothing to edit.
 * - `Space`: toggle the focused row's selection.
 * - `Escape`: demote cell mode → row mode, or clear focus when
 *   already in row mode.
 *
 * Each action is gated on the matching feature flag: pressing `Space`
 * with `enableRowSelection` off, for example, is a no-op rather than
 * silently swallowing the keystroke (the event is "handled" — the
 * orchestrator returns from dispatching — but no preventDefault, so
 * default browser behaviour stays available).
 *
 * Enter / F2 priority order:
 * 1. In cell mode with an editable column (column declares
 *    `meta.editVariant` and `enableEditing` is on), start the edit.
 *    Editing wins over expanding so the user can still edit a row
 *    that also happens to be expandable.
 * 2. `F2` (Excel's "force edit" shortcut) never falls through to
 *    expand — if editing wasn't available, the keystroke is just
 *    swallowed.
 * 3. Otherwise, if the row can expand, toggle expansion.
 *
 * Returns `true` for any matched key so the orchestrator stops
 * dispatching further.
 */
export const handleSharedActionKey = <TData>(ctx: KeydownContext<TData>): boolean => {
	const { event, params, visibleColumns, focusedRowIndex, focusedColumnIndex } = ctx;
	switch (event.key) {
		case 'Enter':
		case 'F2': {
			if (focusedRowIndex < 0) return true;
			const row = params.rows[focusedRowIndex];
			if (!row) return true;
			if (params.navMode === 'cell' && focusedColumnIndex >= 0) {
				const column = visibleColumns[focusedColumnIndex];
				const editVariant = column?.columnDef.meta?.editVariant;
				if (params.enableEditing && editVariant && column) {
					event.preventDefault();
					params.setEditingCell({ rowId: row.id, columnId: column.id });
					return true;
				}
			}
			if (event.key === 'F2') return true;
			if (params.enableExpanding && row.getCanExpand()) {
				event.preventDefault();
				row.toggleExpanded();
			}
			return true;
		}
		case ' ': {
			if (!params.enableRowSelection || focusedRowIndex < 0) return true;
			const row = params.rows[focusedRowIndex];
			if (!row?.getCanSelect()) return true;
			event.preventDefault();
			row.toggleSelected();
			return true;
		}
		case 'Escape':
			event.preventDefault();
			if (params.navMode === 'cell') {
				// First Escape demotes to row mode; the row's background
				// highlights instead of the cell ring.
				params.setNavMode('row');
			} else {
				params.setFocusedCell(null);
			}
			return true;
	}
	return false;
};
