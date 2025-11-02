import { PAGE_STEP, type KeydownContext } from './types';

/**
 * Dispatch a keydown event while the grid is in `cell` navigation
 * mode. Cell mode renders a focus ring on a single cell; bindings:
 *
 * - Arrow keys move ±1 cell.
 * - `PageUp` / `PageDown` jump `PAGE_STEP` rows up / down.
 * - `Home` / `End` jump within the current row.
 * - `Ctrl` / `Meta` + `Home` / `End` jump to the table corners
 *   (top-left / bottom-right).
 *
 * Returns `true` when the key matched a cell-mode binding so the
 * orchestrator can stop dispatching. Returns `false` for unmatched
 * keys, letting the orchestrator fall through to the shared-action
 * handler (Enter / F2 / Space / Escape).
 */
export const handleCellModeKey = <TData>(ctx: KeydownContext<TData>): boolean => {
	const { event, params, visibleColumns, focusedRowIndex, focusedColumnIndex, moveTo } = ctx;
	switch (event.key) {
		case 'ArrowUp':
			event.preventDefault();
			moveTo(focusedRowIndex - 1, focusedColumnIndex);
			return true;
		case 'ArrowDown':
			event.preventDefault();
			moveTo(focusedRowIndex + 1, focusedColumnIndex);
			return true;
		case 'ArrowLeft':
			event.preventDefault();
			moveTo(focusedRowIndex, focusedColumnIndex - 1);
			return true;
		case 'ArrowRight':
			event.preventDefault();
			moveTo(focusedRowIndex, focusedColumnIndex + 1);
			return true;
		case 'PageUp':
			event.preventDefault();
			moveTo(focusedRowIndex - PAGE_STEP, focusedColumnIndex);
			return true;
		case 'PageDown':
			event.preventDefault();
			moveTo(focusedRowIndex + PAGE_STEP, focusedColumnIndex);
			return true;
		case 'Home':
			event.preventDefault();
			if (event.ctrlKey || event.metaKey) {
				moveTo(0, 0);
			} else {
				moveTo(focusedRowIndex, 0);
			}
			return true;
		case 'End':
			event.preventDefault();
			if (event.ctrlKey || event.metaKey) {
				moveTo(params.rows.length - 1, visibleColumns.length - 1);
			} else {
				moveTo(focusedRowIndex, visibleColumns.length - 1);
			}
			return true;
	}
	return false;
};
