'use no memo';

import { type InputHTMLAttributes, useEffect, useState } from 'react';

type Props = {
	value: string | number;
	onChange: (value: string | number) => void;
	debounce?: number;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>;

/**
 * Controlled `<input>` that defers `onChange` until the user pauses
 * typing. Stops the table from re-filtering on every keystroke —
 * particularly noticeable on large datasets and on server-side
 * filtering where every change is a network round-trip.
 *
 * The local state mirrors the external `value` prop using React's
 * "adjust state during render when a prop changes" pattern instead
 * of `useEffect(() => setValue(initialValue), [initialValue])`.
 * When the parent overwrites the value (e.g. a Clear button), the
 * `prevExternal` comparison resets local state in the same render
 * pass without a post-paint setState.
 */
export const DebouncedInput = ({ value: initialValue, onChange, debounce = 300, ...rest }: Props) => {
	const [value, setValue] = useState<string | number>(initialValue);
	const [prevExternal, setPrevExternal] = useState<string | number>(initialValue);
	if (initialValue !== prevExternal) {
		setPrevExternal(initialValue);
		setValue(initialValue);
	}

	useEffect(() => {
		const timer = setTimeout(() => {
			if (value !== initialValue) onChange(value);
		}, debounce);
		return () => clearTimeout(timer);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [value, debounce]);

	return <input {...rest} value={value} onChange={(event) => setValue(event.target.value)} />;
};
