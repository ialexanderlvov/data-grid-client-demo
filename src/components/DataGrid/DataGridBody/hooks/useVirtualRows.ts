/* eslint-disable react-hooks/incompatible-library */
import { useVirtualizer } from '@tanstack/react-virtual';

type VirtualizerOptions = Parameters<typeof useVirtualizer>[0];

type UseVirtualRowsParams = Omit<VirtualizerOptions, 'getScrollElement' | 'estimateSize' | 'count'> &
	Partial<Pick<VirtualizerOptions, 'getScrollElement' | 'estimateSize'>> & {
		scrollContainer: HTMLDivElement | null;
		estimateRowHeight: number;
		/** Total number of rows after grouping / filtering, before
		 *  windowing — i.e. `table.getRowModel().rows.length`. */
		rowCount: number;
	};

/**
 * Thin wrapper around `useVirtualizer` tailored to this grid's needs.
 * It only derives two arguments — `getScrollElement` (from the grid's
 * `scrollContainer`) and `estimateSize` (from `estimateRowHeight`) —
 * and lets every other virtualizer option through unchanged via
 * `...rest`.
 *
 * When `enabled` is `false`, `count` is forced to `0` so the
 * virtualizer doesn't reserve any scroll height; the non-virtualized
 * code path renders rows directly into the DOM in that case.
 *
 * `scrollMargin` is not passed by default — the body rows sit inside a
 * container that already follows the sticky header in normal flow, so
 * scroll offsets are body-relative without needing an extra margin.
 */
export const useVirtualRows = ({
	scrollContainer,
	estimateRowHeight,
	enabled,
	rowCount,
	...rest
}: UseVirtualRowsParams) => {
	return useVirtualizer<Element, Element>({
		enabled,
		count: enabled ? rowCount : 0,
		getScrollElement: () => scrollContainer,
		estimateSize: () => estimateRowHeight,
		...rest,
	});
};
