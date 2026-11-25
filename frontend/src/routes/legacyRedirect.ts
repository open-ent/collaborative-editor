import { matchPath } from 'react-router-dom';

/**
 * Chemin actuel d'un ancien lien AngularJS à fragment, sinon `null`.
 * `#/view/:id` reste produit par le socle (explorateur du springboard, recherche, éditeur), par les
 * notifications déjà émises et par les favoris des usagers.
 */
export const legacyRedirect = (hash: string): string | null => {
  const view = matchPath('/view/:id', hash);
  if (view) return `/id/${view.params.id}`;
  return null;
};
