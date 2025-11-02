'use no memo';

import { type ChangeEvent, type MouseEvent, useEffect, useRef } from 'react';

import { cn } from '../../../utils/cn';

type Props = {
	checked: boolean;
	indeterminate?: boolean;
	disabled?: boolean;
	onChange: (event: ChangeEvent<HTMLInputElement>) => void;
	className?: string;
	'aria-label'?: string;
};

/**
 * `<input type=checkbox>` that supports the tri-state indeterminate
 * look. The native input exposes `indeterminate` only as a DOM
 * property (not a JSX attribute), so we sync it imperatively via a
 * ref every time the prop changes.
 *
 * `click` propagation is stopped so toggling selection doesn't
 * accidentally fire any row-level click handler on the table.
 */
export const IndeterminateCheckbox = ({
	checked,
	indeterminate,
	disabled,
	onChange,
	className,
	'aria-label': ariaLabel,
}: Props) => {
	const ref = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (ref.current) {
			ref.current.indeterminate = !!indeterminate && !checked;
		}
	}, [indeterminate, checked]);

	const stopPropagation = (event: MouseEvent<HTMLInputElement>) => {
		event.stopPropagation();
	};

	return (
		<input
			ref={ref}
			type='checkbox'
			checked={checked}
			disabled={disabled}
			onChange={onChange}
			onClick={stopPropagation}
			aria-label={ariaLabel}
			className={cn('size-4 cursor-pointer accent-gray-900 disabled:cursor-not-allowed disabled:opacity-50', className)}
		/>
	);
};
