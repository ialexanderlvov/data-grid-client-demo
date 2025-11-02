import { useEffect, useRef } from 'react';

import type { DataGridVisibleRowRange } from '../../DataGrid/DataGrid.props';

/**
 * Fire `onChange({ startIndex, endIndex })` whenever the virtualizer's
 * mounted row range actually changes. Two guard conditions prevent
 * spurious calls:
 *
 * 1. The initial empty frame (`startIndex < 0`) — emitted before the
 *    first measurement settles — is skipped so the consumer never sees
 *    a `(-1, -1)` tuple.
 * 2. The previous `(start, end)` is cached in a ref and compared on
 *    every effect run; the virtualizer can re-emit the same window
 *    from different code paths (mount, post-measurement settle), and
 *    consumers usually don't want to react to that duplicate.
 */
export const useVisibleRowRangeNotifier = (
	startIndex: number,
	endIndex: number,
	onChange: ((range: DataGridVisibleRowRange) => void) | undefined,
) => {
	const lastFiredRef = useRef({ startIndex: -1, endIndex: -1 });

	useEffect(() => {
		if (!onChange || startIndex < 0) return;
		if (lastFiredRef.current.startIndex === startIndex && lastFiredRef.current.endIndex === endIndex) return;
		lastFiredRef.current = { startIndex, endIndex };
		onChange({ startIndex, endIndex });
	}, [startIndex, endIndex, onChange]);
};
