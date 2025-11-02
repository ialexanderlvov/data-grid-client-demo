import { type RefObject, createContext } from 'react';

/**
 * Animation handle written into `ColumnDragColdState.dropTransition`
 * once the user drops a column. `flipDelta` is the visual pixel
 * offset between the active column's on-screen position at drop time
 * and its new resting slot in the post-reorder layout. The drop
 * animation interpolates `translateX` from `flipDelta` back to `0`
 * over `COLUMN_DROP_ANIMATION_MS`.
 */
export type ColumnDropTransition = {
	columnId: string;
	flipDelta: number;
	animating: boolean;
};

/**
 * "Cold" state — changes only on drag start, drag end / cancel, and
 * the animation state transitions. Held in React state so consumers
 * that need to render on those moments (the CSS-var subscriber, the
 * sortable cell variant) can pick it up via context.
 */
export type ColumnDragColdState = {
	activeColumnId: string | null;
	dropTransition: ColumnDropTransition | null;
};

/**
 * "Hot" state — updates on every pointer event during a drag. Held
 * in a ref so writes don't trigger re-renders; subscribers
 * (`writeDragVars`) listen for changes via `subscribe()`. Skipping
 * React state on this path is what keeps the drag visually smooth:
 * no `setState` → no re-render per pointer event → no row tree walk.
 */
export type ColumnDragHotState = {
	deltaX: number;
	overColumnId: string | null;
};

export const INITIAL_COLD_STATE: ColumnDragColdState = {
	activeColumnId: null,
	dropTransition: null,
};

export const INITIAL_HOT_STATE: ColumnDragHotState = {
	deltaX: 0,
	overColumnId: null,
};

/** Duration of the drop animation in milliseconds. Kept here as the
 *  single source of truth — both the React state machine
 *  (`useDropAnimation`) and the CSS-variable writer (`writeDragVars`)
 *  consume it. */
export const COLUMN_DROP_ANIMATION_MS = 220;

/** CSS easing for the drop animation. Matches the "fast-out, slow-in"
 *  curve used elsewhere in the grid for state changes. */
export const COLUMN_DROP_ANIMATION_EASING = 'cubic-bezier(0.2, 0, 0, 1)';

/**
 * Controller value exposed through `ColumnDragControllerContext`.
 * Bundles the cold-state snapshot together with the hot-state ref +
 * subscription mechanism so different consumers can pick the right
 * shape for their needs.
 */
export type ColumnDragController = {
	cold: ColumnDragColdState;
	hotStateRef: RefObject<ColumnDragHotState>;
	/** Subscribe to hot-state changes (`deltaX` / `overColumnId`
	 *  updates). Returns the unsubscribe function. */
	subscribe: (callback: () => void) => () => void;
};

/** Default value when `<DataGridColumnDragDropProvider/>` isn't
 *  mounted. The subscribe is a no-op and the refs point at frozen
 *  initials — consumers that never see drag-related state get the
 *  empty defaults without crashing. */
const NOOP_REF: RefObject<ColumnDragHotState> = { current: INITIAL_HOT_STATE };

const NOOP_CONTROLLER: ColumnDragController = {
	cold: INITIAL_COLD_STATE,
	hotStateRef: NOOP_REF,
	subscribe: () => () => {},
};

export const ColumnDragControllerContext = createContext<ColumnDragController>(NOOP_CONTROLLER);
