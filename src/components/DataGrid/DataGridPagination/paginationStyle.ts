/**
 * Shared Tailwind class for pagination navigation buttons (first,
 * previous, next, last). Centralised here so visual tweaks
 * (border, disabled opacity, hover) land in one place and the four
 * buttons can't drift apart.
 */
export const PAGINATION_BUTTON_CLASS =
	'rounded border border-gray-200 px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50';
