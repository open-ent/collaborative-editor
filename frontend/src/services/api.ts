import { odeServices } from '@open-ent/client';

/** Entrée du tableau `shared` d'une ressource entcore : `{ userId | groupId, "<action>": true }`. */
export type SharedEntry = {
  userId?: string;
  groupId?: string;
  [action: string]: string | boolean | undefined;
};

export interface Pad {
  _id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  owner?: { userId: string; displayName: string };
  shared?: SharedEntry[];
  trashed?: boolean;
  /** Adresse d'écriture du pad (Etherpad). */
  url?: string;
  /** Adresse en lecture seule du pad (Etherpad). */
  readOnlyUrl?: string;
}

/** Action de ressource qui autorise l'écriture dans le pad (PUT /collaborativeeditor/:id). */
export const CONTRIB_RIGHT =
  'net-atos-entng-collaborativeeditor-controllers-CollaborativeEditorController|update';

/**
 * Charge un pad. Le serveur ouvre au passage la session Etherpad de l'usager (cookie `sessionID`
 * posé sur le domaine), ce qui doit précéder l'affichage du pad dans l'iframe.
 */
export async function getPad(id: string): Promise<Pad> {
  const http = odeServices.http();
  const pad = await http.get<Pad>(`/collaborativeeditor/${encodeURIComponent(id)}`);
  if (http.isResponseError()) {
    throw new Response('', {
      status: http.latestResponse.status,
      statusText: http.latestResponse.statusText,
    });
  }
  return pad;
}

/**
 * Ferme la session Etherpad de l'usager. `keepalive` : la requête doit survivre à la fermeture de
 * l'onglet (comme le faisait `window.onunload` dans l'IHM AngularJS).
 */
export function deletePadSession(id: string): void {
  try {
    void fetch(`/collaborativeeditor/deleteSession/${encodeURIComponent(id)}`, {
      credentials: 'same-origin',
      keepalive: true,
    });
  } catch {
    // Sans conséquence : la session Etherpad expire d'elle-même.
  }
}

/** L'usager peut-il écrire dans ce pad ? Le propriétaire oui ; sinon, un partage qui le vise (lui ou un de ses groupes) doit accorder la contribution. */
export function canContribute(pad: Pad, userId: string | undefined, groupIds: string[] = []): boolean {
  if (!userId) return false;
  if (pad.owner?.userId === userId) return true;
  return (pad.shared ?? []).some((entry) => {
    const targetsMe = entry.userId
      ? entry.userId === userId
      : !!entry.groupId && groupIds.includes(entry.groupId);
    return targetsMe && entry[CONTRIB_RIGHT] === true;
  });
}

/** Adresse à charger dans l'iframe : écriture si l'usager contribue, lecture seule sinon. */
export function padFrameUrl(pad: Pad, contributor: boolean): string | undefined {
  return contributor ? pad.url : (pad.readOnlyUrl ?? undefined);
}
