'use no memo';

import { EditableSelectInput } from './EditableSelectInput';
import { EditableTextInput } from './EditableTextInput';

import './editingMeta';

type Variant = 'text' | 'number' | 'select';

type Props = {
	variant: Variant;
	initialValue: unknown;
	options?: ReadonlyArray<{ value: string; label: string }>;
	onSave: (value: unknown) => void;
	onCancel: () => void;
	className?: string;
};

/**
 * Dispatches to the variant-specific input component based on the
 * column's `meta.editVariant`. Each variant owns its own auto-focus
 * + keyboard behaviour because the commit semantics differ between
 * text-style inputs (Enter / blur commit) and select inputs (change
 * commits, blur cancels).
 */
export const EditableCellInput = ({ variant, initialValue, options, onSave, onCancel, className }: Props) => {
	if (variant === 'select') {
		return (
			<EditableSelectInput
				initialValue={initialValue}
				options={options ?? []}
				onSave={onSave}
				onCancel={onCancel}
				className={className}
			/>
		);
	}
	return (
		<EditableTextInput
			variant={variant}
			initialValue={initialValue}
			onSave={onSave}
			onCancel={onCancel}
			className={className}
		/>
	);
};
