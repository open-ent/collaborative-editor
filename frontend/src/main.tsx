import { EdificeClientProvider, EdificeThemeProvider } from '@open-ent/react';
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';

import './i18n';
import { router } from './routes';

// Le bootstrap openent n'est pas bundlé : il est chargé au runtime par
// <link href="/assets/themes/openent-bootstrap/index.css"> (index.html), comme blog / wiki / calendar.
//
// Pas de <StrictMode> : son double montage fermerait la session Etherpad ouverte par le loader
// (nettoyage de l'effet de la page du pad) avant même l'affichage de l'iframe.

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error: unknown) => {
      if (error === '0090') window.location.replace('/auth/login');
    },
  }),
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
  },
});

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <EdificeClientProvider params={{ app: 'collaborativeeditor' }}>
      <EdificeThemeProvider>
        <RouterProvider router={router} />
      </EdificeThemeProvider>
    </EdificeClientProvider>
  </QueryClientProvider>,
);
