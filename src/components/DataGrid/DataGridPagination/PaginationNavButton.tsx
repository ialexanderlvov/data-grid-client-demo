'use no memo';

import type { ReactNode } from 'react';

import { PAGINATION_BUTTON_CLASS } from './paginationStyle';

type Props = {
	/** Target page (1-based) the consumer's `onClick` will fire with. */
	targetPage: number;
	disabled: boolean;
	onClick: (page: number) => void;
	ariaLabel: string;
	children: ReactNode;
};

/**
 * One of the four pagination nav buttons (first / prev / next /
 * last). Centralises the disabled-state styling and click wiring
 * so the four buttons can't drift apart visually. `children` is
 * the visible glyph (`«` / `««` / `»` / `»»`).
 */
export const PaginationNavButton = ({ targetPage, disabled, onClick, ariaLabel, children }: Props) => (
	<button
		type='button'
		onClick={() => onClick(targetPage)}
		disabled={disabled}
		aria-label={ariaLabel}
		className={PAGINATION_BUTTON_CLASS}
	>
		{children}
	</button>
);
