import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export type PopoverPosition = { top: number; left: number };

export type UseAnchoredPopoverResult<Trigger extends HTMLElement, Content extends HTMLElement> = {
	isOpen: boolean;
	open: () => void;
	close: () => void;
	toggle: () => void;
	/** Attach to the trigger element. Position is read from this
	 *  element's `getBoundingClientRect()` every time the popover
	 *  opens. */
	triggerRef: RefObject<Trigger | null>;
	/** Attach to the floating popover root. Used to detect
	 *  outside-clicks (clicks inside the content are not treated as
	 *  outside-clicks). */
	contentRef: RefObject<Content | null>;
	/** `position: fixed` coordinates for the popover root. `null`
	 *  until the first open. Default placement is bottom-left, 4px
	 *  below the trigger. */
	position: PopoverPosition | null;
};

/**
 * Generic anchored popover with portal-friendly positioning. The
 * hook owns:
 *
 * - open / close state, with `open` / `close` / `toggle` setters,
 * - a measurement of the trigger's `getBoundingClientRect()` taken
 *   each time the popover opens, exposed as `{ top, left }` for the
 *   consumer to apply as `position: fixed` style,
 * - global `mousedown` and `Escape` listeners that close the popover
 *   when the user clicks outside the trigger or the content.
 *
 * Pairs with `createPortal` — the consumer renders the trigger
 * normally (with `triggerRef`) and the floating content into a
 * portal (with `contentRef` + the `position` style). The hook
 * itself renders nothing.
 *
 * Use this when the popover needs to escape an `overflow: hidden`
 * ancestor (filter popover above the header row). For in-flow
 * dropdowns that can live inside their trigger's wrapper, see
 * `useDismissOnOutside` instead.
 */
export const useAnchoredPopover = <
	Trigger extends HTMLElement = HTMLButtonElement,
	Content extends HTMLElement = HTMLDivElement,
>(): UseAnchoredPopoverResult<Trigger, Content> => {
	const [isOpen, setIsOpen] = useState(false);
	const triggerRef = useRef<Trigger | null>(null);
	const contentRef = useRef<Content | null>(null);
	const [position, setPosition] = useState<PopoverPosition | null>(null);

	useLayoutEffect(() => {
		if (!isOpen || !triggerRef.current) return;
		const rect = triggerRef.current.getBoundingClientRect();
		setPosition({ top: rect.bottom + 4, left: rect.left });
	}, [isOpen]);

	useEffect(() => {
		if (!isOpen) return;
		const onPointerDown = (event: MouseEvent) => {
			const target = event.target as Node;
			if (contentRef.current?.contains(target)) return;
			if (triggerRef.current?.contains(target)) return;
			setIsOpen(false);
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

	return { isOpen, open, close, toggle, triggerRef, contentRef, position };
};
