import { useEffect, useMemo } from 'react';

import {
  AppHeader,
  Badge,
  Breadcrumb,
  EmptyScreen,
  LoadingScreen,
  useEdificeClient,
  useTrashedResource,
} from '@open-ent/react';
import { IWebApp } from '@open-ent/client';
import { useTranslation } from 'react-i18next';
import { LoaderFunctionArgs, useLoaderData, useParams } from 'react-router-dom';

import illuError from '@images/emptyscreen/illu-error.svg';
import { Pad, canContribute, deletePadSession, getPad, padFrameUrl } from '~/services/api';

/** Charge le pad ; la réponse ouvre la session Etherpad avant que l'iframe ne soit rendue. */
export async function loader({ params }: LoaderFunctionArgs): Promise<Pad> {
  return getPad(params.id!);
}

export function PadPage() {
  const pad = useLoaderData() as Pad;
  const { id } = useParams();
  const { t } = useTranslation();
  const { init, user, currentApp } = useEdificeClient();

  useTrashedResource(id);

  // Fermeture de la session Etherpad en quittant la page (navigation interne ou fermeture d'onglet).
  useEffect(() => {
    if (!id) return;
    const close = () => deletePadSession(id);
    window.addEventListener('pagehide', close);
    return () => {
      window.removeEventListener('pagehide', close);
      close();
    };
  }, [id]);

  const contributor = useMemo(
    () => canContribute(pad, user?.userId, user?.groupsIds ?? []),
    [pad, user],
  );
  const src = padFrameUrl(pad, contributor);

  if (!init) return <LoadingScreen position={false} />;

  return (
    <div className="pad-page">
      <AppHeader
        isFullscreen
        render={() =>
          contributor ? null : (
            <Badge variant={{ type: 'chip' }}>
              {t('collaborativeeditor.readonly', { ns: 'collaborativeeditor' })}
            </Badge>
          )
        }
      >
        <Breadcrumb app={currentApp as IWebApp} name={pad.name} />
      </AppHeader>
      {src ? (
        <iframe
          id="collaborative-editor-iframe"
          className="pad-frame"
          title={pad.name}
          src={src}
          allow="clipboard-read; clipboard-write"
        />
      ) : (
        <div className="d-flex justify-content-center mt-64">
          <EmptyScreen
            imageSrc={illuError}
            imageAlt=""
            title={t('oops')}
            text={t('collaborativeeditor.unavailable', { ns: 'collaborativeeditor' })}
          />
        </div>
      )}
    </div>
  );
}
