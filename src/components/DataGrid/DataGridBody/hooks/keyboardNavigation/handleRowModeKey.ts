import { PAGE_STEP, type KeydownContext } from './types';

/**
 * Dispatch a keydown event while the grid is in `row` navigation mode.
 * Row mode highlights the focused row's background instead of a single
 * cell; bindings:
 *
 * - `ArrowUp` / `ArrowDown` move ±1 row.
 * - `PageUp` / `PageDown` jump `PAGE_STEP` rows.
 * - `Home` / `End` jump to first / last row.
 * - `ArrowRight` drills back into cell mode at the held column (no
 *   movement; just a mode switch).
 * - `ArrowLeft` collapses an expanded row, or stays put when the row
 *   isn't expanded (avoids bouncing the user out of the grid on
 *   left-edge spam).
 *
 * `columnHold` preserves the user's last column when navigating
 * between rows. If the focused column was hidden or removed (and
 * `findIndex` returned -1), it falls back to column 0.
 *
 * Returns `true` whenever the key matched a row-mode binding. Note
 * that `ArrowLeft` still returns `true` in the "not expanded" case —
 * the orchestrator should not fall through to the shared-action
 * handler from there.
 */
export const handleRowModeKey = <TData>(ctx: KeydownContext<TData>): boolean => {
	const { event, params, focusedRowIndex, focusedColumnIndex, moveTo } = ctx;
	const columnHold = focusedColumnIndex < 0 ? 0 : focusedColumnIndex;
	switch (event.key) {
		case 'ArrowUp':
			event.preventDefault();
			moveTo(focusedRowIndex - 1, columnHold);
			return true;
		case 'ArrowDown':
			event.preventDefault();
			moveTo(focusedRowIndex + 1, columnHold);
			return true;
		case 'PageUp':
			event.preventDefault();
			moveTo(focusedRowIndex - PAGE_STEP, columnHold);
			return true;
		case 'PageDown':
			event.preventDefault();
			moveTo(focusedRowIndex + PAGE_STEP, columnHold);
			return true;
		case 'Home':
			event.preventDefault();
			moveTo(0, columnHold);
			return true;
		case 'End':
			event.preventDefault();
			moveTo(params.rows.length - 1, columnHold);
			return true;
		case 'ArrowRight':
			// "Drill into" the row — switch to cell mode at the current column
			// (no movement). User can then arrow left/right inside the row.
			event.preventDefault();
			params.setNavMode('cell');
			return true;
		case 'ArrowLeft': {
			// Collapse if expanded; otherwise stay put. Avoids bouncing the
			// user out of the grid on left-edge spam.
			if (!params.enableExpanding || focusedRowIndex < 0) {
				return true;
			}
			const row = params.rows[focusedRowIndex];
			if (!row?.getIsExpanded()) {
				return true;
			}
			event.preventDefault();
			row.toggleExpanded();
			return true;
		}
	}
	return false;
};
