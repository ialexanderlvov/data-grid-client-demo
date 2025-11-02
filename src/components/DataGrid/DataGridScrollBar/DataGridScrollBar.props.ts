import type { HTMLAttributes } from 'react';

export type DataGridScrollBarOrientation = 'horizontal' | 'vertical';

export type DataGridScrollBarProps = HTMLAttributes<HTMLDivElement> & {
	orientation: DataGridScrollBarOrientation;
};
