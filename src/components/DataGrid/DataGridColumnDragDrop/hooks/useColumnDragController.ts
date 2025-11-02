import { useContext } from 'react';

import { type ColumnDragController, ColumnDragControllerContext } from '../ColumnDragStateContext';

/**
 * Read the full column-drag controller — cold state, hot-state ref,
 * and the subscribe function. Reserved for the provider's internal
 * CSS-variable subscriber; everything else should call
 * `useColumnDragState()` for the React-managed cold slice only, which
 * avoids forcing a re-render on every pointer move.
 */
export const useColumnDragController = (): ColumnDragController => useContext(ColumnDragControllerContext);
