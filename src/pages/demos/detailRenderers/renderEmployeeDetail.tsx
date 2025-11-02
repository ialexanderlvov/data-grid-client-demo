import type { ReactNode } from 'react';
import type { Row } from '@tanstack/react-table';

import type { Employees } from '../../../api/generated/model/employees';

// Plain render function (lowercase, not a component) — avoids the Fast
// Refresh "only export components" rule fighting us when the file also
// exports `renderEmployeeDetail` (also a plain function, not a component).
const renderField = (label: string, value: ReactNode) =>
	value === undefined || value === null || value === '' ? null : (
		<div key={label} className='flex flex-col gap-0.5'>
			<span className='text-xs font-medium tracking-wide text-gray-500 uppercase'>{label}</span>
			<span className='text-sm text-gray-900'>{value}</span>
		</div>
	);

// Demo-specific detail renderer for the `Employees` entity — shows the
// fields you'd typically want under a row: contact info, employment block,
// performance / vacation block, skills as chips, notes. Lives in the demo
// directory (not the library) so the grid stays opinion-free.
export const renderEmployeeDetail = (row: Row<unknown>) => {
	const emp = row.original as Employees;
	const skills = Array.isArray(emp.skills) ? emp.skills : [];

	return (
		<div className='grid grid-cols-1 gap-4 rounded-md border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4'>
			<div className='flex flex-col gap-3'>
				<div className='flex items-center gap-3'>
					{emp.avatarUrl && (
						<img src={emp.avatarUrl} alt='' className='size-10 rounded-full border border-gray-200 object-cover' />
					)}
					<div className='min-w-0'>
						<div className='truncate text-sm font-semibold text-gray-900'>{emp.fullName ?? '—'}</div>
						<div className='truncate text-xs text-gray-500'>{emp.position ?? '—'}</div>
					</div>
				</div>
				{renderField('Email', emp.email)}
				{renderField('Phone', emp.phone)}
			</div>

			<div className='flex flex-col gap-3'>
				{renderField('Department', emp.department)}
				{renderField('Level', emp.level)}
				{renderField('Employment', emp.employmentType)}
				{renderField('Status', emp.status)}
			</div>

			<div className='flex flex-col gap-3'>
				{renderField(
					'Salary',
					emp.salary != null ? `${emp.salary.toLocaleString()} ${emp.currency ?? ''}`.trim() : null,
				)}
				{renderField('Bonus', emp.bonus != null ? `${emp.bonus.toLocaleString()} ${emp.currency ?? ''}`.trim() : null)}
				{renderField('Performance', emp.performanceScore)}
				{renderField('Vacation days left', emp.vacationDaysLeft)}
				{renderField('Remote', emp.remote ? 'Yes' : emp.remote === false ? 'No' : null)}
			</div>

			<div className='flex flex-col gap-3'>
				{renderField('Hire date', emp.hireDate)}
				{renderField('Birth date', emp.birthDate)}
				{renderField('Location', [emp.city, emp.country].filter(Boolean).join(', ') || null)}
				{renderField('Timezone', emp.timezone)}
				{skills.length > 0 && (
					<div className='flex flex-col gap-1'>
						<span className='text-xs font-medium tracking-wide text-gray-500 uppercase'>Skills</span>
						<div className='flex flex-wrap gap-1'>
							{skills.map((s) => (
								<span key={s} className='rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs text-gray-700'>
									{s}
								</span>
							))}
						</div>
					</div>
				)}
				{emp.notes &&
					renderField('Notes', <span className='block text-sm leading-snug text-gray-700'>{emp.notes}</span>)}
			</div>
		</div>
	);
};
