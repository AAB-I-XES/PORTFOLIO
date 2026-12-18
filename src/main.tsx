import {StrictMode, Suspense, lazy} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';

const App = lazy(() => import('./App.tsx'));
const ProjectsPage = lazy(() => import('./ProjectsPage.tsx'));
const isProjectsPage = window.location.pathname.replace(/\/+$/, '') === '/projects';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense
      fallback={
        <div
          aria-label="Loading page"
          style={{ position: 'fixed', inset: 0, background: '#000' }}
        />
      }
    >
      {isProjectsPage ? <ProjectsPage /> : <App />}
    </Suspense>
  </StrictMode>,
);
