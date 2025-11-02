import type { ReactNode } from 'react';
import type { Row } from '@tanstack/react-table';

import type { Transactions } from '../../../api/generated/model/transactions';

// Plain render function (lowercase, not a component) — keeps the file
// Fast-Refresh friendly: only `renderTransactionDetail` is exported.
const renderField = (label: string, value: ReactNode) =>
	value === undefined || value === null || value === '' ? null : (
		<div key={label} className='flex flex-col gap-0.5'>
			<span className='text-xs font-medium tracking-wide text-gray-500 uppercase'>{label}</span>
			<span className='text-sm text-gray-900'>{value}</span>
		</div>
	);

const formatMoney = (value: number | undefined, currency?: string) =>
	value == null ? null : `${value.toLocaleString()} ${currency ?? ''}`.trim();

// Demo-specific detail renderer for the `Transactions` entity — shows the
// useful fields under a row: timestamps, money block, parties, geo. Used by
// `/demos/group-and-expand` for leaf rows (group parents have their own
// label row, not a detail panel).
export const renderTransactionDetail = (row: Row<unknown>) => {
	const tx = row.original as Transactions;
	return (
		<div className='grid grid-cols-1 gap-4 rounded-md border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4'>
			<div className='flex flex-col gap-3'>
				{renderField('ID', <code className='font-mono text-xs'>{tx.id}</code>)}
				{renderField('Reference', tx.reference)}
				{renderField('Type', tx.type)}
				{renderField('Status', tx.status)}
				{renderField('Channel', tx.channel)}
			</div>

			<div className='flex flex-col gap-3'>
				{renderField('Created at', tx.createdAt)}
				{renderField('Posted at', tx.postedAt)}
				{renderField('Category', tx.category)}
				{renderField('Merchant', tx.merchant)}
				{renderField('Description', <span className='text-sm leading-snug'>{tx.description}</span>)}
			</div>

			<div className='flex flex-col gap-3'>
				{renderField('Amount', formatMoney(tx.amount, tx.currency))}
				{renderField('Fee', formatMoney(tx.fee, tx.currency))}
				{renderField('Balance after', formatMoney(tx.balanceAfter, tx.currency))}
				{renderField('Currency', tx.currency)}
			</div>

			<div className='flex flex-col gap-3'>
				{renderField('From account', <code className='font-mono text-xs'>{tx.fromAccount}</code>)}
				{renderField('To account', <code className='font-mono text-xs'>{tx.toAccount}</code>)}
				{renderField('Location', [tx.city, tx.country].filter(Boolean).join(', ') || null)}
				{renderField('IP', <code className='font-mono text-xs'>{tx.ip}</code>)}
				{renderField('Device', tx.device)}
			</div>
		</div>
	);
};
