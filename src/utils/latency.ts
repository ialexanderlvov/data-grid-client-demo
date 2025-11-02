export const LATENCY_STORAGE_KEY = 'data-grid:latency';

export const getStoredLatency = (): number | null => {
	if (typeof window === 'undefined') return null;
	const raw = window.localStorage.getItem(LATENCY_STORAGE_KEY);
	if (raw === null || raw === '') return null;
	const parsed = Number(raw);
	if (!Number.isFinite(parsed) || parsed < 0) return null;
	return parsed;
};

export const setStoredLatency = (value: number | null) => {
	if (typeof window === 'undefined') return;
	if (value === null) {
		window.localStorage.removeItem(LATENCY_STORAGE_KEY);
	} else {
		window.localStorage.setItem(LATENCY_STORAGE_KEY, String(value));
	}
};
