import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import './index.css';
import App from './App.tsx';
import { EmployeesPage } from './pages/EmployeesPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { TransactionsRandomPage } from './pages/TransactionsRandomPage';
import { TransactionsRandomWithoutSkeletonPage } from './pages/TransactionsRandomWithoutSkeletonPage';
import { TransactionsDynamicPage } from './pages/TransactionsDynamicPage';
import { TransactionsAllPage } from './pages/TransactionsAllPage';
import { TransactionsCursorPage } from './pages/TransactionsCursorPage';
import { TransactionsServerSortPage } from './pages/TransactionsServerSortPage';
import { TransactionsClientFilterPage } from './pages/TransactionsClientFilterPage';
import { EntityStrategyPage } from './pages/EntityStrategyPage';
import { CustomDemoPage } from './pages/demos/CustomDemoPage';

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
		},
	},
});

createRoot(document.getElementById('root')!).render(
	<QueryClientProvider client={queryClient}>
		<BrowserRouter>
			<Routes>
				<Route element={<App />}>
					<Route index element={<EmployeesPage />} />
					<Route path='employees' element={<EmployeesPage />} />
					<Route path='transactions' element={<TransactionsPage />} />
					<Route path='transactions-random' element={<TransactionsRandomPage />} />
					<Route path='transactions-random-without-skeleton' element={<TransactionsRandomWithoutSkeletonPage />} />
					<Route path='transactions-dynamic' element={<TransactionsDynamicPage />} />
					<Route path='transactions-all' element={<TransactionsAllPage />} />
					<Route path='transactions-cursor' element={<TransactionsCursorPage />} />
					<Route path='transactions-server-sort' element={<TransactionsServerSortPage />} />
					<Route path='transactions-client-filter' element={<TransactionsClientFilterPage />} />
					<Route path='data/:entity/:strategy' element={<EntityStrategyPage />} />
					<Route path='demos/:demoKey' element={<CustomDemoPage />} />
				</Route>
			</Routes>
		</BrowserRouter>
	</QueryClientProvider>,
);
