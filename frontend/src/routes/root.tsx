import { Layout, LoadingScreen, useEdificeClient } from '@open-ent/react';
import { Outlet } from 'react-router-dom';

import { basename } from '.';
import { legacyRedirect } from './legacyRedirect';

/** Ancien lien AngularJS (`/collaborativeeditor#/view/:id`) : redirection vers la page du pad. */
export const loader = async () => {
  const hashLocation = location.hash.substring(1);
  if (hashLocation) {
    const redirectPath = legacyRedirect(hashLocation);
    if (redirectPath) {
      location.replace(location.origin + basename.replace(/\/$/g, '') + redirectPath);
    }
  }
  return null;
};

export function Root() {
  const { init } = useEdificeClient();

  if (!init) return <LoadingScreen position={false} />;

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export default Root;
