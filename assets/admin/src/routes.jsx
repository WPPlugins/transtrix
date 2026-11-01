import { Route, Routes } from 'react-router-dom';
import ExportPage from './pages/ExportPage';
import ModuleDetailPage from './pages/ModuleDetailPage';
import WholeSitePage from './pages/WholeSitePage';
import ImportPage from './pages/ImportPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

const AppRoutes = () => (
	<Routes>
		<Route path="/" element={ <ExportPage /> } />
		<Route path="/whole-site" element={ <WholeSitePage /> } />
		<Route path="/export/:module" element={ <ModuleDetailPage /> } />
		<Route path="/import" element={ <ImportPage /> } />
		<Route path="/history" element={ <HistoryPage /> } />
		<Route path="/settings" element={ <SettingsPage /> } />
		<Route path="*" element={ <NotFoundPage /> } />
	</Routes>
);

export default AppRoutes;
