import { lazy } from 'react';
import { HashRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import AppShell from '@/components/AppShell';
import DemoErrorBoundary from '@/components/DemoErrorBoundary';

const MapPage = lazy(() => import('@/pages/MapPage'));
const TimelinePage = lazy(() => import('@/pages/TimelinePage'));
const DiagnosticsPage = lazy(() => import('@/pages/DiagnosticsPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const SetupPage = lazy(() => import('@/pages/SetupPage'));

export default function App() {
  return (
    <DemoErrorBoundary>
      <Router>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<MapPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/diagnostics" element={<DiagnosticsPage />} />
            <Route path="/setup" element={<SetupPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<PageNotFound />} />
          </Route>
        </Routes>
      </Router>
    </DemoErrorBoundary>
  );
}
