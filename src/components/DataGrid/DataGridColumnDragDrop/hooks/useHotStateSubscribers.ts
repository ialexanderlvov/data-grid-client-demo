import { useCallback, useEffect, useRef } from 'react';

export type HotStateSubscribers = {
	/** Register a callback. Returns the unsubscribe function. */
	subscribe: (callback: () => void) => () => void;
	/** Notify all subscribers on the next animation frame. Repeated
	 *  calls within the same frame coalesce into a single flush. */
	emit: () => void;
};

/**
 * Subscribers Set + rAF-coalesced flusher for the column-drag
 * provider's hot state (`deltaX` / `overColumnId`, updated on every
 * pointer event).
 *
 * High-frequency pointer devices fire 120+ pointermove events per
 * second; the browser only repaints at the monitor's refresh rate,
 * so dispatching to subscribers on every event wastes work and
 * starves the main thread. Coalescing into a single rAF callback
 * keeps work proportional to refresh rate.
 *
 * Cleanup cancels the pending frame so a flush queued after unmount
 * can't fire into removed subscribers.
 */
export const useHotStateSubscribers = (): HotStateSubscribers => {
	const subscribersRef = useRef<Set<() => void>>(new Set());
	const rafIdRef = useRef<number | null>(null);

	const subscribe = useCallback((callback: () => void) => {
		subscribersRef.current.add(callback);
		return () => {
			subscribersRef.current.delete(callback);
		};
	}, []);

	const emit = useCallback(() => {
		if (rafIdRef.current !== null) return;
		rafIdRef.current = requestAnimationFrame(() => {
			rafIdRef.current = null;
			for (const cb of subscribersRef.current) cb();
		});
	}, []);

	useEffect(() => {
		return () => {
			if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
		};
	}, []);

	return { subscribe, emit };
};
