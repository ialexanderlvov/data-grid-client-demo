import { useEffect, useLayoutEffect, useRef } from 'react';

type UseReachBottomNotifierParams = {
	scrollContainer: HTMLDivElement | null;
	onReachBottom?: () => void;
	threshold: number;
	enabled: boolean;
};

/**
 * Fire `onReachBottom` once when the scroll position crosses into the
 * bottom-threshold zone. The callback only re-fires after the user has
 * scrolled out of the zone and back in, so a single page transition
 * doesn't spam the consumer.
 *
 * Callers are expected to flip `enabled` to `false` while a fetch is in
 * flight (or when there are no more pages to load) so the notifier
 * pauses without having to unmount.
 *
 * `enabled` and `onReachBottom` are read through refs so the scroll
 * listener doesn't re-attach on every consumer re-render. Only
 * `scrollContainer` and `threshold` end up in the effect deps.
 */
export const useReachBottomNotifier = ({
	scrollContainer,
	onReachBottom,
	threshold,
	enabled,
}: UseReachBottomNotifierParams) => {
	const enabledRef = useRef(enabled);
	const callbackRef = useRef(onReachBottom);

	useLayoutEffect(() => {
		enabledRef.current = enabled;
		callbackRef.current = onReachBottom;
	});

	useEffect(() => {
		if (!scrollContainer) {
			return;
		}

		let wasInZone = false;

		const check = () => {
			if (!enabledRef.current) {
				return;
			}
			const distance = scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;
			const isInZone = distance <= threshold;

			if (isInZone && !wasInZone) {
				callbackRef.current?.();
			}
			wasInZone = isInZone;
		};

		scrollContainer.addEventListener('scroll', check, { passive: true });
		// Initial check covers the "already at the bottom on mount" case
		// (e.g. when content is shorter than the viewport).
		check();

		return () => scrollContainer.removeEventListener('scroll', check);
	}, [scrollContainer, threshold]);
};
