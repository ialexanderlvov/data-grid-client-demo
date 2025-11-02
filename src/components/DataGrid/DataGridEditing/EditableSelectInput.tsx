'use no memo';

import { type ChangeEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';

import { cn } from '../../../utils/cn';
import { EDITABLE_INPUT_CLASS } from './editableInputStyle';

type Props = {
	initialValue: unknown;
	options: ReadonlyArray<{ value: string; label: string }>;
	onSave: (value: unknown) => void;
	onCancel: () => void;
	className?: string;
};

/**
 * Select cell editor. Commits immediately on change — there's no
 * notion of "still typing" the way text inputs have. Escape cancels;
 * blur cancels too (no in-progress value to commit). Auto-focused
 * on mount so the user can use arrow keys to pick the next option
 * straight away.
 */
export const EditableSelectInput = ({ initialValue, options, onSave, onCancel, className }: Props) => {
	const selectRef = useRef<HTMLSelectElement | null>(null);
	const [value, setValue] = useState<string>(initialValue == null ? '' : String(initialValue));
	const committedRef = useRef(false);

	useEffect(() => {
		selectRef.current?.focus();
	}, []);

	const onChange = (event: ChangeEvent<HTMLSelectElement>) => {
		setValue(event.target.value);
		committedRef.current = true;
		onSave(event.target.value);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLSelectElement>) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			if (committedRef.current) return;
			committedRef.current = true;
			onSave(value);
		} else if (event.key === 'Escape') {
			event.preventDefault();
			committedRef.current = true;
			onCancel();
		}
	};

	return (
		<select
			ref={selectRef}
			value={value}
			onChange={onChange}
			onBlur={() => onCancel()}
			onKeyDown={onKeyDown}
			className={cn(EDITABLE_INPUT_CLASS, 'cursor-pointer', className)}
		>
			{options.map((opt) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
	);
};
