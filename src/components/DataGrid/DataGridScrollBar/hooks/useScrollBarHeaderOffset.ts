import { useEffect, type RefObject } from 'react';

type UseScrollBarHeaderOffsetParams = {
	scrollBarRef: RefObject<HTMLDivElement | null>;
	headerContainer: HTMLDivElement | null;
	isHorizontal: boolean;
};

/**
 * Push the vertical proxy scrollbar's `top` down by the sticky
 * header's height so the bar starts beneath the header rather than
 * behind it. Re-measures on header resize via `ResizeObserver`.
 *
 * Horizontal bars don't need this — their position along the X
 * axis isn't affected by the header.
 */
export const useScrollBarHeaderOffset = ({
	scrollBarRef,
	headerContainer,
	isHorizontal,
}: UseScrollBarHeaderOffsetParams) => {
	useEffect(() => {
		if (isHorizontal) {
			return;
		}
		const scrollBar = scrollBarRef.current;
		if (!scrollBar) {
			return;
		}
		const update = () => {
			scrollBar.style.top = headerContainer ? `${headerContainer.clientHeight}px` : '0px';
		};
		update();
		if (!headerContainer) {
			return;
		}
		const resizeObserver = new ResizeObserver(update);
		resizeObserver.observe(headerContainer);

		return () => resizeObserver.disconnect();
	}, [scrollBarRef, headerContainer, isHorizontal]);
};
