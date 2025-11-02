'use no memo';

import {
	type DragCancelEvent,
	type DragEndEvent,
	type DragMoveEvent,
	type DragOverEvent,
	type DragStartEvent,
	DndContext,
	KeyboardSensor,
	MouseSensor,
	TouchSensor,
	closestCenter,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import { restrictToFirstScrollableAncestor, restrictToHorizontalAxis } from '@dnd-kit/modifiers';
import { type ReactNode, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import {
	type ColumnDragColdState,
	type ColumnDragController,
	ColumnDragControllerContext,
	type ColumnDragHotState,
	INITIAL_COLD_STATE,
	INITIAL_HOT_STATE,
} from './ColumnDragStateContext';
import { useDropAnimation } from './hooks/useDropAnimation';
import { useHotStateSubscribers } from './hooks/useHotStateSubscribers';
import { computeDragClampBounds, type DragClampBounds } from './logic/computeDragClampBounds';
import { computeReorderResult } from './logic/computeReorderResult';
import { writeDragVars } from './writeDragVars';

/** Clamp `value` into `[bounds.min, bounds.max]`. Passes the value
 *  through unchanged when no bounds are active (between drags). */
const clamp = (value: number, bounds: DragClampBounds | null): number => {
	if (!bounds) return value;
	if (value < bounds.min) return bounds.min;
	if (value > bounds.max) return bounds.max;
	return value;
};

/**
 * Provider for column drag-and-drop. Wraps `children` in a
 * `DndContext` (`@dnd-kit/core`) and a `ColumnDragControllerContext`
 * that exposes the running drag state to descendant cells. Mounted
 * by `<DataGrid>` only when `enableColumnDragDrop` is on.
 *
 * State is split into two layers:
 * - **Cold** (`ColumnDragColdState`) lives in React state and only
 *   changes on drag start / drop / animation transitions. Consumers
 *   read it through `useColumnDragState()`.
 * - **Hot** (`ColumnDragHotState`) lives in a ref and updates on
 *   every pointer event. Subscribers (the CSS-variable writer
 *   below) listen via `subscribe()` and read the ref imperatively.
 *
 * The CSS-variable writer (`writeDragVars`) runs inside a
 * `useLayoutEffect` so the post-reorder `flipDelta` transform lands
 * in the same commit that updates `columnOrder`. A `useEffect` would
 * give the browser one frame to paint the dropped column at its new
 * natural position before the transform arrives — that's the visible
 * snap we're avoiding.
 */
export const DataGridColumnDragDropProvider = ({ children }: { children: ReactNode }) => {
	const { table, scrollContainer } = useDataGridContext();
	const [cold, setCold] = useState<ColumnDragColdState>(INITIAL_COLD_STATE);
	const hotStateRef = useRef<ColumnDragHotState>(INITIAL_HOT_STATE);
	const dragClampRef = useRef<DragClampBounds | null>(null);

	const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor), useSensor(KeyboardSensor));
	const { subscribe, emit } = useHotStateSubscribers();

	const onDragStart = useCallback(
		(event: DragStartEvent) => {
			const id = String(event.active.id);
			hotStateRef.current = { deltaX: 0, overColumnId: id };
			setCold({ activeColumnId: id, dropTransition: null });
			// Pre-compute the unpinned-band clamp once; column widths and
			// pinning don't change mid-drag.
			dragClampRef.current = computeDragClampBounds(table, id);
		},
		[table],
	);

	const onDragMove = useCallback(
		(event: DragMoveEvent) => {
			const deltaX = clamp(event.delta.x, dragClampRef.current);
			const prev = hotStateRef.current;
			if (prev.deltaX === deltaX) return;
			hotStateRef.current = { ...prev, deltaX };
			emit();
		},
		[emit],
	);

	const onDragOver = useCallback(
		(event: DragOverEvent) => {
			const prev = hotStateRef.current;
			const next = event.over ? String(event.over.id) : null;
			if (prev.overColumnId === next) return;
			hotStateRef.current = { ...prev, overColumnId: next };
			emit();
		},
		[emit],
	);

	const finishDrag = useCallback(
		(event: DragEndEvent | DragCancelEvent, applyReorder: boolean) => {
			const { active, over, delta } = event;
			const activeId = String(active.id);
			// Mirror onDragMove's clamp here as well — if the user
			// released while past the legal band, the pre-animation
			// `flipDelta` should still start from the clamped
			// position rather than snap there visibly during the
			// drop animation.
			const currentDeltaX = clamp(delta.x, dragClampRef.current);

			const reorder = applyReorder && over ? computeReorderResult(table, activeId, String(over.id)) : null;
			const flipDelta = reorder ? currentDeltaX - reorder.visualSlotShift : currentDeltaX;

			hotStateRef.current = INITIAL_HOT_STATE;
			dragClampRef.current = null;
			setCold({
				activeColumnId: null,
				dropTransition: { columnId: activeId, flipDelta, animating: false },
			});

			if (reorder) {
				table.setColumnOrder(reorder.newOrder);
			}
		},
		[table],
	);

	const onDragEnd = useCallback((event: DragEndEvent) => finishDrag(event, true), [finishDrag]);
	const onDragCancel = useCallback((event: DragCancelEvent) => finishDrag(event, false), [finishDrag]);

	useDropAnimation(cold, setCold);

	// CSS-variable writer. The `useLayoutEffect` choice is load-
	// bearing — see the component-level JSDoc for why a regular
	// `useEffect` would cause a one-frame snap at drop time.
	useLayoutEffect(() => {
		if (!scrollContainer) return;
		const apply = () => {
			writeDragVars(scrollContainer, table, cold, hotStateRef.current);
		};
		apply();
		return subscribe(apply);
	}, [scrollContainer, table, cold, subscribe]);

	const controller = useMemo<ColumnDragController>(() => ({ cold, hotStateRef, subscribe }), [cold, subscribe]);

	// `restrictToFirstScrollableAncestor` clamps the active column's
	// translate to the scroll container's bounds. In fit-to-width
	// mode this prevents the transformed cell from extending past
	// the right edge — without it, the cell would grow `scrollWidth`
	// and feed into dnd-kit's autoscroll, scrolling the table
	// infinitely to the right. The band clamp above further keeps
	// the cell from crossing into a pinned region.
	const modifiers = useMemo(() => [restrictToHorizontalAxis, restrictToFirstScrollableAncestor], []);

	return (
		<DndContext
			collisionDetection={closestCenter}
			modifiers={modifiers}
			// Vertical autoscroll has nothing to do for horizontal column drag,
			// and near viewport edges it would scroll the virtualizer mid-drag.
			autoScroll={false}
			sensors={sensors}
			onDragStart={onDragStart}
			onDragMove={onDragMove}
			onDragOver={onDragOver}
			onDragEnd={onDragEnd}
			onDragCancel={onDragCancel}
		>
			<ColumnDragControllerContext.Provider value={controller}>{children}</ColumnDragControllerContext.Provider>
		</DndContext>
	);
};
