'use no memo';

import { type KeyboardEvent, useEffect, useRef, useState } from 'react';

import { cn } from '../../../utils/cn';
import { EDITABLE_INPUT_CLASS } from './editableInputStyle';

type Props = {
	/** `'text'` keeps the raw string; `'number'` parses to a number
	 *  at commit time (empty input becomes `null`). */
	variant: 'text' | 'number';
	initialValue: unknown;
	onSave: (value: unknown) => void;
	onCancel: () => void;
	className?: string;
};

/**
 * Text / number cell editor. Holds the in-progress value locally so
 * the parent doesn't see every keystroke — only commits on blur or
 * Enter, and cancels on Escape. Auto-focused on mount and selects
 * all text so the user can overwrite immediately after click-to-edit.
 *
 * The `committedRef` guard prevents a second `onSave` from firing
 * when blur lands right after Enter (both code paths would otherwise
 * commit the same value). It also blocks blur-after-Escape from
 * accidentally re-committing.
 */
export const EditableTextInput = ({ variant, initialValue, onSave, onCancel, className }: Props) => {
	const inputRef = useRef<HTMLInputElement | null>(null);
	const [value, setValue] = useState<string>(initialValue == null ? '' : String(initialValue));
	const committedRef = useRef(false);

	useEffect(() => {
		const el = inputRef.current;
		if (!el) return;
		el.focus();
		el.select();
	}, []);

	const commit = (raw: string) => {
		if (committedRef.current) return;
		committedRef.current = true;
		const next = variant === 'number' ? (raw === '' ? null : Number(raw)) : raw;
		onSave(next);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			commit(value);
		} else if (event.key === 'Escape') {
			event.preventDefault();
			committedRef.current = true;
			onCancel();
		}
	};

	return (
		<input
			ref={inputRef}
			type={variant === 'number' ? 'number' : 'text'}
			value={value}
			onChange={(event) => setValue(event.target.value)}
			onBlur={() => commit(value)}
			onKeyDown={onKeyDown}
			className={cn(EDITABLE_INPUT_CLASS, className)}
		/>
	);
};
