import type { Dispatch, SetStateAction } from 'react';
import type { Column, Row, Table } from '@tanstack/react-table';
import type { Virtualizer } from '@tanstack/react-virtual';

/**
 * Granularity of keyboard navigation.
 * - `'cell'`: a focus ring is drawn around the focused cell; arrows
 *   move ±1 cell, Home/End jump within the row, Enter starts edit.
 * - `'row'`: the focused row's background is highlighted instead;
 *   arrows move ±1 row, ArrowRight drills back into cell mode,
 *   ArrowLeft collapses an expanded row.
 */
export type NavigationMode = 'cell' | 'row';

/** Identity of the cell currently holding keyboard focus, or `null`
 *  when nothing is focused. */
export type FocusedCell = { rowId: string; columnId: string } | null;

/** Identity of the cell currently in edit mode, or `null` when no edit
 *  is active. Mirrors `FocusedCell`'s shape but is kept separate so
 *  callers can tell "focused" apart from "actively being edited". */
export type EditingCell = { rowId: string; columnId: string } | null;

/** Full input bundle of the `useKeyboardNavigation` hook. Includes both
 *  state and setters, plus the table + virtualizer needed for index
 *  math and `scrollToIndex` calls. */
export type UseKeyboardNavigationParams<TData> = {
	enabled: boolean;
	table: Table<TData>;
	rows: Row<TData>[];
	scrollContainer: HTMLDivElement | null;
	/** Virtualizer from `useVirtualRows`, or `null` when virtualization
	 *  is off. When present, `moveTo` calls `scrollToIndex` to mount
	 *  rows that fall outside the current window before scrolling
	 *  them into view. */
	virtualizer: Virtualizer<Element, Element> | null;
	focusedCell: FocusedCell;
	setFocusedCell: Dispatch<SetStateAction<FocusedCell>>;
	navMode: NavigationMode;
	setNavMode: Dispatch<SetStateAction<NavigationMode>>;
	editingCell: EditingCell;
	setEditingCell: Dispatch<SetStateAction<EditingCell>>;
	enableRowSelection: boolean;
	enableExpanding: boolean;
	enableEditing: boolean;
};

/** Imperative focus + scroll mover used by every key dispatcher.
 *  Built once per keydown via `createMoveTo`. */
export type MoveFocusFn = (rowIndex: number, columnIndex: number) => void;

/**
 * Bundle passed to every key-dispatch helper (`handleCellModeKey`,
 * `handleRowModeKey`, `handleSharedActionKey`). Built once per keydown
 * in the orchestrator and forwarded to whichever dispatcher applies for
 * the current `navMode`.
 */
export type KeydownContext<TData> = {
	event: KeyboardEvent;
	params: UseKeyboardNavigationParams<TData>;
	visibleColumns: Column<TData, unknown>[];
	/** Index of the focused row in `params.rows`, or `-1` when no row
	 *  is focused / the focused row was removed. */
	focusedRowIndex: number;
	/** Index of the focused column in `visibleColumns`, or `-1`. */
	focusedColumnIndex: number;
	moveTo: MoveFocusFn;
};

/** Number of rows PageUp / PageDown skip per press. */
export const PAGE_STEP = 10;

/** CSS selector the click delegation handler uses to find the body
 *  cell that a click hit — cells render with this `data-slot` attr. */
export const CELL_SELECTOR = '[data-slot="data-grid-body-row-cell"]';

const NAVIGATION_KEYS = new Set<string>([
	'ArrowUp',
	'ArrowDown',
	'ArrowLeft',
	'ArrowRight',
	'PageUp',
	'PageDown',
	'Home',
	'End',
]);

/**
 * Predicate for directional keys (arrows / PgUp / PgDn / Home / End).
 * Used by the orchestrator to detect the "first navigation keystroke
 * with no focus yet" case and land the user on the top-left cell.
 */
export const isNavigationKey = (key: string): boolean => NAVIGATION_KEYS.has(key);
