import { useContext } from 'react';

import { type ColumnDragColdState, ColumnDragControllerContext } from '../ColumnDragStateContext';

/**
 * Read the React-managed cold slice of the column-drag state.
 *
 * Hot state (`deltaX` / `overColumnId`, updated on every pointer
 * move) is intentionally NOT exposed here — reading it through a
 * context would force every consumer to re-render at the browser's
 * input rate. Callers that need hot state should subscribe through
 * `useColumnDragController()` directly.
 */
export const useColumnDragState = (): ColumnDragColdState => useContext(ColumnDragControllerContext).cold;
