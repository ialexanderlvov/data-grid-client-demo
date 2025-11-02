import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export type DismissOnOutsideResult<Wrapper extends HTMLElement> = {
	isOpen: boolean;
	open: () => void;
	close: () => void;
	toggle: () => void;
	/** Attach to the wrapper element that holds both the trigger
	 *  and the popover content. Outside-clicks are detected via
	 *  `!wrapper.contains(target)`. */
	wrapperRef: RefObject<Wrapper | null>;
};

/**
 * Open / close state for an in-flow dropdown that renders the
 * floating panel as a direct DOM child of its trigger's wrapper.
 * Dismisses on outside `mousedown` and on Escape.
 *
 * Unlike `useAnchoredPopover`, this hook does no positioning — the
 * consumer relies on CSS (`absolute top-full` and friends) for
 * layout. Use this for dropdowns that don't need to escape an
 * `overflow: hidden` ancestor (column visibility panel); reach for
 * `useAnchoredPopover` when a portal is required.
 */
export const useDismissOnOutside = <
	Wrapper extends HTMLElement = HTMLDivElement,
>(): DismissOnOutsideResult<Wrapper> => {
	const [isOpen, setIsOpen] = useState(false);
	const wrapperRef = useRef<Wrapper | null>(null);

	useEffect(() => {
		if (!isOpen) return;
		const onPointerDown = (event: MouseEvent) => {
			if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setIsOpen(false);
		};
		document.addEventListener('mousedown', onPointerDown);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('mousedown', onPointerDown);
			document.removeEventListener('keydown', onKey);
		};
	}, [isOpen]);

	const open = useCallback(() => setIsOpen(true), []);
	const close = useCallback(() => setIsOpen(false), []);
	const toggle = useCallback(() => setIsOpen((v) => !v), []);

	return { isOpen, open, close, toggle, wrapperRef };
};
