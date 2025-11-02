'use no memo';

import { cn } from '../../../utils/cn';
import { DataGridScrollArea } from '../DataGridScrollArea/DataGridScrollArea';
import { DataGridScrollBar } from '../DataGridScrollBar/DataGridScrollBar';

import type { DataGridRootProps } from './DataGridRoot.props';

/**
 * Outer chrome of the grid: a bordered, rounded panel that hosts
 * the scroll area plus the two proxy scrollbars (horizontal +
 * vertical). Children land inside the scroll area, so the consumer
 * typically passes `<DataGridHeader/>` + `<DataGridBody/>` as
 * children of `<DataGridRoot/>`.
 *
 * Layout: `flex-col` + `overflow-hidden` so the scroll area is the
 * only scroll container; the scrollbars are positioned absolutely
 * over the panel.
 */
export const DataGridRoot = ({ children, className, ...props }: DataGridRootProps) => {
	return (
		<div
			data-slot='data-grid-root'
			className={cn(
				'relative flex h-full flex-col overflow-hidden rounded-md border border-gray-200 bg-white text-sm',
				className,
			)}
			{...props}
		>
			<DataGridScrollArea>{children}</DataGridScrollArea>
			<DataGridScrollBar orientation='vertical' />
			<DataGridScrollBar orientation='horizontal' />
		</div>
	);
};
