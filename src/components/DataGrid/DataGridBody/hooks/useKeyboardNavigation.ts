import { useEffect, useLayoutEffect, useRef } from 'react';

import { createMoveTo } from './keyboardNavigation/createMoveTo';
import { handleCellModeKey } from './keyboardNavigation/handleCellModeKey';
import { handleRowModeKey } from './keyboardNavigation/handleRowModeKey';
import { handleSharedActionKey } from './keyboardNavigation/handleSharedActionKey';
import {
	CELL_SELECTOR,
	isNavigationKey,
	type KeydownContext,
	type UseKeyboardNavigationParams,
} from './keyboardNavigation/types';

// Re-export the public-facing types so existing consumers (`DataGridContext`,
// the settings layer, etc.) can keep importing from the orchestrator
// without having to know about the `keyboardNavigation/` subdirectory.
export type { EditingCell, FocusedCell, NavigationMode } from './keyboardNavigation/types';

/**
 * Orchestrator hook that wires four independent effects responsible for
 * keyboard interaction inside the body:
 *
 * 1. **Keydown listener** — attached to the scroll container. Builds a
 *    `KeydownContext` per event and dispatches it through the three
 *    pure handlers in `./keyboardNavigation/` (cell mode → row mode →
 *    shared actions). Reads the latest `params` snapshot through a ref
 *    so the listener does not re-attach on every focus / selection /
 *    sort tick.
 * 2. **Click delegation** — matches the closest body cell via
 *    `data-slot="data-grid-body-row-cell"` and updates `focusedCell`
 *    from its `data-row-id` / `data-column-id` attrs. Deliberately does
 *    NOT flip `navMode`: the user's mode preference (set via the
 *    settings radio or a prior Esc / ArrowRight) wins.
 * 3. **Focus restore after editing** — when an edit ends and the
 *    browser parks focus on `<body>` (the input unmounted and nothing
 *    else grabbed focus), the scroll container takes focus back so
 *    arrow keys resume without an extra click.
 * 4. **Reset on disable** — toggling the feature off clears stale
 *    focus so the last-focused cell doesn't keep its ring once the
 *    flag flips back on.
 *
 * `latestParamsRef` is the shared "latest closure" capture. Each
 * effect reads `latestParamsRef.current` rather than putting `params`
 * in its deps, which lets the listeners stay attached across the
 * frequent state changes (focus / selection / sort / etc.).
 */
export const useKeyboardNavigation = <TData>(params: UseKeyboardNavigationParams<TData>) => {
	const latestParamsRef = useRef(params);
	useLayoutEffect(() => {
		latestParamsRef.current = params;
	});

	// 1. Keydown — mode-aware navigation + shared actions.
	useEffect(() => {
		if (!params.enabled || !params.scrollContainer) return;
		const container = params.scrollContainer;

		const onKeyDown = (event: KeyboardEvent) => {
			const currentParams = latestParamsRef.current;
			if (!currentParams.enabled) return;
			// `EditableCellInput` owns keystrokes while editing — own Enter /
			// Escape handlers. No-op here so they don't fight.
			if (currentParams.editingCell) return;

			const visibleColumns = currentParams.table.getVisibleLeafColumns();
			if (visibleColumns.length === 0 || currentParams.rows.length === 0) return;

			const focusedRowIndex = currentParams.focusedCell
				? currentParams.rows.findIndex((r) => r.id === currentParams.focusedCell!.rowId)
				: -1;
			const focusedColumnIndex = currentParams.focusedCell
				? visibleColumns.findIndex((c) => c.id === currentParams.focusedCell!.columnId)
				: -1;
			const moveTo = createMoveTo(currentParams, visibleColumns, currentParams.rows, container);

			// First navigation keystroke with no focus yet lands on top-left.
			// Keeps the grid usable when the user Tab-focuses fresh.
			if (!currentParams.focusedCell && isNavigationKey(event.key)) {
				event.preventDefault();
				moveTo(0, 0);
				return;
			}

			const ctx: KeydownContext<TData> = {
				event,
				params: currentParams,
				visibleColumns,
				focusedRowIndex,
				focusedColumnIndex,
				moveTo,
			};

			const modeHandled = currentParams.navMode === 'cell' ? handleCellModeKey(ctx) : handleRowModeKey(ctx);
			if (modeHandled) return;
			handleSharedActionKey(ctx);
		};

		container.addEventListener('keydown', onKeyDown);
		return () => container.removeEventListener('keydown', onKeyDown);
	}, [params.enabled, params.scrollContainer]);

	// 2. Click delegation — set focus from cell data attrs without forcing
	//    a mode change (`navMode` stays at the user's chosen granularity).
	useEffect(() => {
		if (!params.enabled || !params.scrollContainer) return;
		const container = params.scrollContainer;

		const onClick = (event: MouseEvent) => {
			const target = event.target;
			if (!(target instanceof HTMLElement)) return;
			const cellEl = target.closest(CELL_SELECTOR) as HTMLElement | null;
			if (!cellEl) return;
			const { rowId, columnId } = cellEl.dataset;
			if (!rowId || !columnId) return;
			latestParamsRef.current.setFocusedCell({ rowId, columnId });
			// `preventScroll: true` because the cell is already in view —
			// otherwise the browser may scroll-snap it to the top.
			container.focus({ preventScroll: true });
		};

		container.addEventListener('click', onClick);
		return () => container.removeEventListener('click', onClick);
	}, [params.enabled, params.scrollContainer]);

	// 3. Restore container focus when an edit ends. The `{...} -> null`
	//    transition is the trigger; initial mount is null-too but the ref
	//    guard skips it. We only steal focus if the browser parked it on
	//    `<body>` (i.e. the input unmounted and nothing else grabbed focus).
	const wasEditingRef = useRef(false);
	useEffect(() => {
		const isEditing = params.editingCell !== null;
		if (wasEditingRef.current && !isEditing && params.scrollContainer) {
			if (document.activeElement === document.body) {
				params.scrollContainer.focus({ preventScroll: true });
			}
		}
		wasEditingRef.current = isEditing;
	}, [params.editingCell, params.scrollContainer]);

	// 4. Toggling the feature off clears the stale focus state — otherwise
	//    the last-focused cell keeps its ring once `enableKeyboardNavigation`
	//    flips back on without the user moving.
	useEffect(() => {
		if (!params.enabled) {
			latestParamsRef.current.setFocusedCell(null);
			latestParamsRef.current.setNavMode('cell');
		}
	}, [params.enabled]);
};
