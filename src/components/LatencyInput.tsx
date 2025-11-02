import { useEffect, useState } from 'react';

import { getStoredLatency, setStoredLatency } from '../utils/latency';

export const LatencyInput = () => {
	const [value, setValue] = useState<string>(() => {
		const stored = getStoredLatency();
		return stored === null ? '' : String(stored);
	});

	useEffect(() => {
		if (value === '') {
			setStoredLatency(null);
			return;
		}
		const parsed = Number(value);
		if (!Number.isFinite(parsed) || parsed < 0) return;
		setStoredLatency(parsed);
	}, [value]);

	return (
		<label className='flex items-center gap-2 text-sm text-gray-700'>
			Latency
			<input
				type='number'
				min={0}
				step={50}
				inputMode='numeric'
				value={value}
				onChange={(e) => setValue(e.target.value)}
				placeholder='ms'
				className='w-24 rounded border border-gray-300 px-2 py-1 text-sm focus:border-gray-900 focus:outline-none'
			/>
		</label>
	);
};
