'use no memo';

type Props = {
	page: number;
	pageCount: number;
	disabled: boolean;
	onChange: (page: number) => void;
};

/**
 * Numeric "jump to page" input. Validates the typed value against
 * `[1, pageCount]` before forwarding to the consumer — values
 * outside the range are silently discarded so the input never
 * requests an invalid page.
 *
 * The input is also disabled when `pageCount <= 1` so the user
 * can't focus a control that has nowhere to jump to.
 */
export const PageJumpInput = ({ page, pageCount, disabled, onChange }: Props) => (
	<input
		type='number'
		min={1}
		max={pageCount}
		value={page}
		onChange={(event) => {
			const next = Number(event.target.value);
			if (Number.isFinite(next) && next >= 1 && next <= pageCount) onChange(next);
		}}
		disabled={disabled || pageCount <= 1}
		aria-label='Go to page'
		className='w-16 rounded border border-gray-200 px-2 py-1 text-center text-sm disabled:cursor-not-allowed disabled:opacity-50'
	/>
);
