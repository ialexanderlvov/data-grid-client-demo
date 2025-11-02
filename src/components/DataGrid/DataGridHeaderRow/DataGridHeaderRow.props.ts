import type { HTMLAttributes } from 'react';
import type { HeaderGroup } from '@tanstack/react-table';

export type DataGridHeaderRowProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	headerGroup: HeaderGroup<unknown>;
};
