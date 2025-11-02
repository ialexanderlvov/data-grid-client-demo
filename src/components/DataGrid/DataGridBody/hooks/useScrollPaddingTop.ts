import { useLayoutEffect, useState } from 'react';

/**
 * Keep `scroll-padding-top` on the scroll container synchronised with
 * the measured height of the sticky header.
 *
 * Why: the browser consults `scroll-padding-top` when resolving
 * `scrollIntoView({ block: 'nearest' })`. Without this, arrow-key
 * navigation to a row that lives just below the header would scroll
 * the row *under* the header (still "in view" technically, but visually
 * covered).
 *
 * Note that we do **not** configure the virtualizer's `scrollMargin`
 * for the same goal — `scrollMargin` shifts item positions and leaves
 * a visible gap above the first row, since the body wrapper is already
 * positioned after the header in normal flow.
 *
 * `ResizeObserver` fires synchronously with the current size on
 * `observe`, so no manual initial measurement is needed — the
 * `setState` only fires from inside the observer callback, which keeps
 * the React-Compiler "setState during render" rule happy.
 *
 * The actual write uses imperative `setProperty` (not the inline-style
 * object) so the React Compiler's "modifying a hook return value" rule
 * doesn't trip on `scrollContainer.style`.
 */
export const useScrollPaddingTop = (scrollContainer: HTMLDivElement | null, headerContainer: HTMLDivElement | null) => {
	const [headerHeight, setHeaderHeight] = useState(0);

	useLayoutEffect(() => {
		if (!headerContainer) return;
		const ro = new ResizeObserver(() => setHeaderHeight(headerContainer.offsetHeight));
		ro.observe(headerContainer);
		return () => ro.disconnect();
	}, [headerContainer]);

	useLayoutEffect(() => {
		if (!scrollContainer) return;
		scrollContainer.style.setProperty('scroll-padding-top', `${headerHeight}px`);
		return () => {
			scrollContainer.style.removeProperty('scroll-padding-top');
		};
	}, [scrollContainer, headerHeight]);
};
