import { useEffect, type RefObject } from 'react';

/**
 * Bridge the internally-owned scroll container element to an optional
 * consumer-supplied ref. Useful for pages that need to read or
 * manipulate scroll position imperatively — e.g. compensating
 * `scrollTop` after prepending items to a virtualized list — without
 * having to reach inside `<DataGridScrollArea/>`.
 *
 * A no-op when no external ref was supplied. The cleanup nulls the
 * external ref on unmount so consumers never see a stale DOM node.
 */
export const useScrollContainerRefBridge = (
	scrollContainer: HTMLDivElement | null,
	externalRef: RefObject<HTMLDivElement | null> | undefined,
) => {
	useEffect(() => {
		if (!externalRef) return;
		externalRef.current = scrollContainer;
		return () => {
			externalRef.current = null;
		};
	}, [scrollContainer, externalRef]);
};
