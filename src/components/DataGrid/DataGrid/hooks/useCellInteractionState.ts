import { useState, type Dispatch, type SetStateAction } from 'react';

import type { FocusedCell, NavigationMode } from '../../DataGridBody/hooks/useKeyboardNavigation';

/** Identity of the cell currently being edited, or `null` when no edit
 *  is active. At most one cell edits at a time, so this is a single
 *  pointer rather than a set. */
export type EditingCell = { rowId: string; columnId: string } | null;

/**
 * Per-cell interaction state owned by `useDataGrid()`: which cell is
 * being edited, which cell holds keyboard focus, and the current
 * navigation granularity (cell vs. row). Kept out of TanStack's table
 * state because these are pure presentation concerns — toggling them
 * shouldn't re-derive any row model.
 */
export type CellInteractionState = {
	editingCell: EditingCell;
	setEditingCell: Dispatch<SetStateAction<EditingCell>>;
	focusedCell: FocusedCell;
	setFocusedCell: Dispatch<SetStateAction<FocusedCell>>;
	navMode: NavigationMode;
	setNavMode: Dispatch<SetStateAction<NavigationMode>>;
};

/**
 * Owns the editing / focus / nav-mode triplet for the grid.
 *
 * `navMode` is seeded from `defaultNavigationMode` and re-syncs whenever
 * the prop changes — flipping the panel radio resets the running grid
 * without forcing the consumer to remount it. Interactive keyboard
 * transitions (Esc / ArrowRight) still flip `navMode` locally between
 * those resyncs.
 *
 * The resync uses React's "adjust state when a prop changes" pattern:
 * we compare the previous prop value and schedule both setStates during
 * render. Doing this in a `useEffect` would force an extra post-render
 * pass and add a frame of stale UI.
 */
export const useCellInteractionState = (defaultNavigationMode: NavigationMode = 'cell'): CellInteractionState => {
	const [editingCell, setEditingCell] = useState<EditingCell>(null);
	const [focusedCell, setFocusedCell] = useState<FocusedCell>(null);
	const [navMode, setNavMode] = useState<NavigationMode>(defaultNavigationMode);
	const [lastDefaultNavigationMode, setLastDefaultNavigationMode] = useState(defaultNavigationMode);
	if (lastDefaultNavigationMode !== defaultNavigationMode) {
		setLastDefaultNavigationMode(defaultNavigationMode);
		setNavMode(defaultNavigationMode);
	}

	return { editingCell, setEditingCell, focusedCell, setFocusedCell, navMode, setNavMode };
};
