import { useEffect, type Dispatch, type SetStateAction } from 'react';

import { COLUMN_DROP_ANIMATION_MS, type ColumnDragColdState } from '../ColumnDragStateContext';

/**
 * Drive the two-step drop animation as a state machine:
 *
 * 1. The drop handler sets
 *    `cold.dropTransition = { columnId, flipDelta, animating: false }`.
 *    `writeDragVars` paints the column at `translateX(flipDelta)` with
 *    no transition — the column visually stays where the user dropped it.
 * 2. Next animation frame: flip `animating` to `true`.
 *    `writeDragVars` paints `translateX(0)` with the transition active —
 *    the column glides from `flipDelta` back to its new resting slot.
 * 3. After `COLUMN_DROP_ANIMATION_MS` ms, clear `dropTransition` so
 *    `writeDragVars` removes the drag CSS variables.
 *
 * The two-step dance is necessary because a single commit that paints
 * the end position with a transition won't animate — the browser has
 * no prior frame to interpolate from. By painting `flipDelta` first
 * and then `0` on the next frame, we give the browser the "start" and
 * "end" snapshots it needs to interpolate.
 */
export const useDropAnimation = (cold: ColumnDragColdState, setCold: Dispatch<SetStateAction<ColumnDragColdState>>) => {
	useEffect(() => {
		const transition = cold.dropTransition;
		if (!transition) return;

		if (!transition.animating) {
			const raf = requestAnimationFrame(() => {
				setCold((s) =>
					s.dropTransition && !s.dropTransition.animating
						? { ...s, dropTransition: { ...s.dropTransition, animating: true } }
						: s,
				);
			});
			return () => cancelAnimationFrame(raf);
		}

		const timer = setTimeout(() => {
			setCold((s) => (s.dropTransition?.animating ? { ...s, dropTransition: null } : s));
		}, COLUMN_DROP_ANIMATION_MS);
		return () => clearTimeout(timer);
	}, [cold.dropTransition, setCold]);
};
