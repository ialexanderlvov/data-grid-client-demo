import { useEffect, type RefObject } from 'react';

type UseScrollBarSyncParams = {
	target: HTMLDivElement | null;
	scrollBarRef: RefObject<HTMLDivElement | null>;
	innerRef: RefObject<HTMLDivElement | null>;
	isHorizontal: boolean;
};

/**
 * Two-way scroll sync between the proxy scrollbar and the real
 * scroll container. The bar's inner sizer is resized to match the
 * target's `scrollWidth` / `scrollHeight` (via a `ResizeObserver`),
 * so the browser produces the right thumb size. Scroll events on
 * either side are proportionally mapped to the other.
 *
 * Suppression counters block the immediate echo: after a
 * programmatic sync, the opposite scroll listener fires once with
 * the new position and would otherwise round-trip the value back
 * (rounded proportional mapping isn't always a perfect inverse).
 * Counting each programmatic write and skipping one event per
 * write keeps the two ends in lockstep without entering an
 * oscillation loop.
 */
export const useScrollBarSync = ({ target, scrollBarRef, innerRef, isHorizontal }: UseScrollBarSyncParams) => {
	useEffect(() => {
		const scrollBar = scrollBarRef.current;
		const inner = innerRef.current;
		if (!target || !scrollBar || !inner) {
			return;
		}

		// Suppress the next scroll callback on the opposite side after a
		// programmatic sync, so rounded proportional mapping doesn't ping
		// values back and forth between the two ends.
		let suppressTarget = 0;
		let suppressBar = 0;

		const getTargetScroll = () => (isHorizontal ? target.scrollWidth : target.scrollHeight);
		const getTargetClient = () => (isHorizontal ? target.clientWidth : target.clientHeight);
		const getBarScroll = () => (isHorizontal ? scrollBar.scrollWidth : scrollBar.scrollHeight);
		const getBarClient = () => (isHorizontal ? scrollBar.clientWidth : scrollBar.clientHeight);
		const getTargetPos = () => (isHorizontal ? target.scrollLeft : target.scrollTop);
		const getBarPos = () => (isHorizontal ? scrollBar.scrollLeft : scrollBar.scrollTop);
		const setBarPos = (v: number) => {
			if (isHorizontal) scrollBar.scrollLeft = v;
			else scrollBar.scrollTop = v;
		};
		const setTargetPos = (v: number) => {
			if (isHorizontal) target.scrollLeft = v;
			else target.scrollTop = v;
		};

		const recomputeContentSize = () => {
			const total = getTargetScroll();
			if (isHorizontal) {
				inner.style.width = `${total}px`;
			} else {
				inner.style.height = `${total}px`;
			}
		};

		const onTargetScroll = () => {
			if (suppressTarget > 0) {
				suppressTarget--;
				return;
			}
			const targetMax = getTargetScroll() - getTargetClient();
			const barMax = getBarScroll() - getBarClient();
			if (targetMax <= 0 || barMax <= 0) return;
			const ratio = getTargetPos() / targetMax;
			const next = Math.round(ratio * barMax);
			if (Math.abs(getBarPos() - next) < 1) return;
			suppressBar++;
			setBarPos(next);
		};

		const onBarScroll = () => {
			if (suppressBar > 0) {
				suppressBar--;
				return;
			}
			const targetMax = getTargetScroll() - getTargetClient();
			const barMax = getBarScroll() - getBarClient();
			if (targetMax <= 0 || barMax <= 0) return;
			const ratio = getBarPos() / barMax;
			const next = Math.round(ratio * targetMax);
			if (Math.abs(getTargetPos() - next) < 1) return;
			suppressTarget++;
			setTargetPos(next);
		};

		target.addEventListener('scroll', onTargetScroll, { passive: true });
		scrollBar.addEventListener('scroll', onBarScroll, { passive: true });

		const resizeObserver = new ResizeObserver(recomputeContentSize);
		resizeObserver.observe(target);
		for (const child of Array.from(target.children)) {
			resizeObserver.observe(child);
		}

		recomputeContentSize();

		return () => {
			target.removeEventListener('scroll', onTargetScroll);
			scrollBar.removeEventListener('scroll', onBarScroll);
			resizeObserver.disconnect();
		};
	}, [target, scrollBarRef, innerRef, isHorizontal]);
};
