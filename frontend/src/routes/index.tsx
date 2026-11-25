import { Explorer } from '@open-ent/explorer/lib';
import { RouteObject, createBrowserRouter } from 'react-router-dom';

import { explorerConfig } from '~/config/explorer';
import PageError from '~/routes/page-error';

import '~/styles/index.css';

export const routes: RouteObject[] = [
  {
    path: '/*',
    async lazy() {
      const { loader, Root: Component } = await import('~/routes/root');
      return { loader, Component };
    },
    errorElement: <PageError />,
    children: [
      {
        index: true,
        element: <Explorer config={explorerConfig} />,
      },
    ],
  },
  {
    path: 'id/:id',
    async lazy() {
      const { loader, PadPage: Component } = await import('~/routes/pad');
      return { loader, Component };
    },
    errorElement: <PageError />,
  },
];

export const basename = import.meta.env.PROD ? '/collaborativeeditor' : '/';

export const router = createBrowserRouter(routes, { basename });
