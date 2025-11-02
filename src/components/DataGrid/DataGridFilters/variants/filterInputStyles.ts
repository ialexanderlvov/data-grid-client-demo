/**
 * Shared Tailwind class for column-filter inputs (text, number,
 * select). Centralised so visual tweaks (border colour, focus ring,
 * padding) stay consistent across variants without three call sites
 * drifting apart.
 */
export const FILTER_INPUT_CLASS =
	'w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-gray-900 focus:outline-none';
