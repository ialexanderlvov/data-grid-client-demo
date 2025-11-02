'use no memo';

import { cn } from '../../../utils/cn';
import { PageJumpInput } from './PageJumpInput';
import { PageSizeSelect } from './PageSizeSelect';
import { PaginationNavButton } from './PaginationNavButton';

type Props = {
	/** Current page, 1-based. */
	page: number;
	/** Total page count. `««` jumps to `1`; `»»` jumps to
	 *  `pageCount`. */
	pageCount: number;
	/** Current page size (rows per page). */
	pageSize: number;
	/** Page-size options for the selector. Pass `null` to hide the
	 *  selector entirely. Defaults to `[25, 50, 100, 200]`. */
	pageSizes?: ReadonlyArray<number> | null;
	/** Disable navigation while a fetch is in flight to avoid the
	 *  user stacking up multiple requests. */
	isLoading?: boolean;
	onPageChange: (page: number) => void;
	/** Omit to hide the page-size selector even when `pageSizes`
	 *  is provided. */
	onPageSizeChange?: (pageSize: number) => void;
	className?: string;
};

const DEFAULT_PAGE_SIZES = [25, 50, 100, 200] as const;

/**
 * Presentational pagination shell. Owns no state of its own — it
 * drives the external `page` / `pageSize` via callbacks, so the
 * consumer can put the source of truth wherever they like
 * (URL params, React Query, an external state machine, etc.).
 *
 * Visual order: optional page-size selector → first → prev →
 * page-jump input → "/ N" total → next → last.
 */
export const DataGridPagination = ({
	page,
	pageCount,
	pageSize,
	pageSizes = DEFAULT_PAGE_SIZES,
	isLoading = false,
	onPageChange,
	onPageSizeChange,
	className,
}: Props) => {
	const canPrev = page > 1 && !isLoading;
	const canNext = page < pageCount && !isLoading;

	return (
		<div className={cn('flex items-center gap-1', className)}>
			{pageSizes && onPageSizeChange && (
				<PageSizeSelect pageSize={pageSize} pageSizes={pageSizes} disabled={isLoading} onChange={onPageSizeChange} />
			)}
			<PaginationNavButton targetPage={1} disabled={!canPrev} onClick={onPageChange} ariaLabel='First page'>
				««
			</PaginationNavButton>
			<PaginationNavButton
				targetPage={Math.max(1, page - 1)}
				disabled={!canPrev}
				onClick={onPageChange}
				ariaLabel='Previous page'
			>
				«
			</PaginationNavButton>
			<PageJumpInput page={page} pageCount={pageCount} disabled={isLoading} onChange={onPageChange} />
			<span className='px-1 text-xs text-gray-500'>/ {pageCount}</span>
			<PaginationNavButton
				targetPage={Math.min(pageCount, page + 1)}
				disabled={!canNext}
				onClick={onPageChange}
				ariaLabel='Next page'
			>
				»
			</PaginationNavButton>
			<PaginationNavButton targetPage={pageCount} disabled={!canNext} onClick={onPageChange} ariaLabel='Last page'>
				»»
			</PaginationNavButton>
		</div>
	);
};
