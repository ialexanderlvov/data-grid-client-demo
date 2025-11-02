'use no memo';

type Props = {
	pageSize: number;
	pageSizes: ReadonlyArray<number>;
	disabled: boolean;
	onChange: (pageSize: number) => void;
};

/**
 * "Per page" label + dropdown selector. The `<select>` is wrapped
 * inside the `<label>` so screen readers associate the two without
 * needing an `htmlFor` / `id` pairing. The visible label text is
 * the literal prefix in front of the dropdown.
 */
export const PageSizeSelect = ({ pageSize, pageSizes, disabled, onChange }: Props) => (
	<label className='mr-2 text-xs text-gray-500'>
		Per page
		<select
			className='ml-1 rounded border border-gray-200 px-1 py-0.5 text-xs'
			value={pageSize}
			onChange={(event) => onChange(Number(event.target.value))}
			disabled={disabled}
		>
			{pageSizes.map((size) => (
				<option key={size} value={size}>
					{size}
				</option>
			))}
		</select>
	</label>
);
