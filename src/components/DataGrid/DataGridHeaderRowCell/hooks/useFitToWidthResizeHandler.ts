'use no memo';

import { useCallback, type MouseEvent as ReactMouseEvent, type TouchEvent as ReactTouchEvent } from 'react';
import type { Header } from '@tanstack/react-table';

import { useDataGridContext } from '../../DataGrid/hooks/useDataGridContext';

const getClientX = (event: ReactMouseEvent | ReactTouchEvent | MouseEvent | TouchEvent): number => {
	if ('touches' in event) {
		return event.touches[0]?.clientX ?? 0;
	}
	return event.clientX;
};

/**
 * Custom resize handler that replaces TanStack's default while
 * `fitToWidth` is on. The default handler grows the table's total
 * width on drag, which breaks the invariant fit-to-width relies on
 * (`sum(visible column sizes) === viewport width`).
 *
 * This handler instead redistributes the drag delta between the
 * column being dragged and its right neighbour: one grows by `delta`
 * pixels, the other shrinks by the same amount, the total stays
 * constant.
 *
 * Live updates flow through CSS variables on the scroll container —
 * `setProperty` calls on every pointer-move event, zero React work
 * below `<DataGrid>` during the drag. On mouseup the final sizes are
 * committed through `setColumnSizing` so TanStack state catches up;
 * `useColumnSizingVars` then re-emits the same values for the same
 * variables, so there's no visual jump.
 *
 * Both columns are clamped into their `[minSize, maxSize]` ranges.
 * Whichever boundary the drag hits first locks the other side at the
 * symmetric value so the sum is preserved exactly.
 */
export const useFitToWidthResizeHandler = (header: Header<unknown, unknown>) => {
	const { table, scrollContainer } = useDataGridContext();

	return useCallback(
		(startEvent: ReactMouseEvent | ReactTouchEvent) => {
			const cols = table.getVisibleLeafColumns();
			const idx = cols.findIndex((c) => c.id === header.column.id);
			const neighbour = cols[idx + 1];
			if (!neighbour) {
				return;
			}

			startEvent.preventDefault();
			const startX = getClientX(startEvent);
			const startCurrent = header.column.getSize();
			const startNeighbour = neighbour.getSize();
			const currentId = header.column.id;
			const neighbourId = neighbour.id;
			const headers = table.getFlatHeaders();
			const currentHeaderId = headers.find((h) => h.column.id === currentId)?.id;
			const neighbourHeaderId = headers.find((h) => h.column.id === neighbourId)?.id;

			// Mirror TanStack's "drag active" state into
			// `columnSizingInfo` so anything keying off
			// `isResizingColumn` (future features, observers) sees the
			// drag, and so the `:active` handle highlight in CSS stays
			// consistent with the default resize handler.
			table.setColumnSizingInfo((prev) => ({
				...prev,
				isResizingColumn: header.column.id,
				startOffset: startX,
				startSize: startCurrent,
				deltaOffset: 0,
				deltaPercentage: 0,
				columnSizingStart: [
					[currentId, startCurrent],
					[neighbourId, startNeighbour],
				],
			}));

			const currentDef = header.column.columnDef;
			const neighbourDef = neighbour.columnDef;
			const minCurrent = currentDef.minSize ?? 100;
			const maxCurrent = currentDef.maxSize ?? Number.POSITIVE_INFINITY;
			const minNeighbour = neighbourDef.minSize ?? 100;
			const maxNeighbour = neighbourDef.maxSize ?? Number.POSITIVE_INFINITY;

			let latestCurrent = startCurrent;
			let latestNeighbour = startNeighbour;

			const apply = (event: MouseEvent | TouchEvent) => {
				const delta = getClientX(event) - startX;
				let nextCurrent = startCurrent + delta;
				let nextNeighbour = startNeighbour - delta;

				// Clamp both sides into their [min, max] ranges.
				// Whichever boundary the drag hits first locks the
				// other side at the symmetric value so the sum of
				// the two columns stays constant.
				if (nextCurrent < minCurrent) {
					nextCurrent = minCurrent;
					nextNeighbour = startNeighbour - (nextCurrent - startCurrent);
				}
				if (nextNeighbour < minNeighbour) {
					nextNeighbour = minNeighbour;
					nextCurrent = startCurrent - (nextNeighbour - startNeighbour);
				}
				if (nextCurrent > maxCurrent) {
					nextCurrent = maxCurrent;
					nextNeighbour = startNeighbour - (nextCurrent - startCurrent);
				}
				if (nextNeighbour > maxNeighbour) {
					nextNeighbour = maxNeighbour;
					nextCurrent = startCurrent - (nextNeighbour - startNeighbour);
				}

				latestCurrent = nextCurrent;
				latestNeighbour = nextNeighbour;

				if (scrollContainer) {
					scrollContainer.style.setProperty(`--col-${currentId}-size`, String(nextCurrent));
					scrollContainer.style.setProperty(`--col-${neighbourId}-size`, String(nextNeighbour));
					if (currentHeaderId) {
						scrollContainer.style.setProperty(`--header-${currentHeaderId}-size`, String(nextCurrent));
					}
					if (neighbourHeaderId) {
						scrollContainer.style.setProperty(`--header-${neighbourHeaderId}-size`, String(nextNeighbour));
					}
				}
			};

			const onMove = (event: MouseEvent | TouchEvent) => apply(event);
			const onEnd = () => {
				document.removeEventListener('mousemove', onMove);
				document.removeEventListener('mouseup', onEnd);
				document.removeEventListener('touchmove', onMove);
				document.removeEventListener('touchend', onEnd);
				table.setColumnSizing((prev) => ({
					...prev,
					[currentId]: latestCurrent,
					[neighbourId]: latestNeighbour,
				}));
				table.setColumnSizingInfo((prev) => ({
					...prev,
					isResizingColumn: false,
					startOffset: null,
					startSize: null,
					deltaOffset: null,
					deltaPercentage: null,
					columnSizingStart: [],
				}));
			};
			document.addEventListener('mousemove', onMove);
			document.addEventListener('mouseup', onEnd);
			document.addEventListener('touchmove', onMove);
			document.addEventListener('touchend', onEnd);
		},
		[table, header, scrollContainer],
	);
};
