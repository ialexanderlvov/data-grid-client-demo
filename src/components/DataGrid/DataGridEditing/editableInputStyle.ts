/**
 * Shared Tailwind class for in-cell edit inputs (text, number,
 * select). Same focus ring + border across variants so the edit
 * affordance reads identically regardless of which underlying input
 * element is mounted.
 */
export const EDITABLE_INPUT_CLASS =
	'w-full min-w-0 rounded border border-blue-400 bg-white px-2 py-1 text-sm shadow-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-200';
