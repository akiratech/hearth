import { HashRouter as Router, Route, Routes } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import PageNotFound from './lib/PageNotFound';
import AppShell from '@/components/AppShell';
// Add page imports here
import MapPage from '@/pages/MapPage';
import TimelinePage from '@/pages/TimelinePage';
import DiagnosticsPage from '@/pages/DiagnosticsPage';
import AboutPage from '@/pages/AboutPage';
import SetupPage from '@/pages/SetupPage';


export default function App(){ return <Router>    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<MapPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/diagnostics" element={<DiagnosticsPage />} />
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes><Toaster /></Router>; }
