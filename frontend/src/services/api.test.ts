import { describe, expect, it } from 'vitest';

import { legacyRedirect } from '~/routes/legacyRedirect';
import { CONTRIB_RIGHT, Pad, canContribute, padFrameUrl } from './api';

const pad: Pad = {
  _id: 'p1',
  name: 'Exposé',
  owner: { userId: 'owner', displayName: 'Propriétaire' },
  url: 'https://ent/pad/p/g$abc?userName=X&lang=fr',
  readOnlyUrl: 'https://ent/pad/p/r.123?userName=X&lang=fr',
  shared: [
    { userId: 'reader', 'net-atos-entng-collaborativeeditor-controllers-CollaborativeEditorController|retrieve': true },
    { userId: 'writer', [CONTRIB_RIGHT]: true },
    { groupId: 'class-6a', [CONTRIB_RIGHT]: true },
  ],
};

describe('canContribute', () => {
  it('accorde l’écriture au propriétaire', () => {
    expect(canContribute(pad, 'owner')).toBe(true);
  });
  it('accorde l’écriture à un contributeur direct', () => {
    expect(canContribute(pad, 'writer')).toBe(true);
  });
  it('accorde l’écriture par un groupe', () => {
    expect(canContribute(pad, 'eleve', ['autre', 'class-6a'])).toBe(true);
  });
  it('la refuse à un simple lecteur', () => {
    expect(canContribute(pad, 'reader')).toBe(false);
  });
  it('la refuse sans usager', () => {
    expect(canContribute(pad, undefined)).toBe(false);
  });
  it('ne confond pas un partage usager avec un groupe du même identifiant', () => {
    expect(canContribute({ ...pad, shared: [{ userId: 'x', [CONTRIB_RIGHT]: true }] }, 'y', ['x'])).toBe(false);
  });
});

describe('padFrameUrl', () => {
  it('ouvre l’adresse d’écriture pour un contributeur', () => {
    expect(padFrameUrl(pad, true)).toBe(pad.url);
  });
  it('ouvre la lecture seule pour un lecteur', () => {
    expect(padFrameUrl(pad, false)).toBe(pad.readOnlyUrl);
  });
  it('n’ouvre rien pour un lecteur sans adresse en lecture seule', () => {
    expect(padFrameUrl({ ...pad, readOnlyUrl: undefined }, false)).toBeUndefined();
  });
});

describe('legacyRedirect', () => {
  it('redirige #/view/:id', () => {
    expect(legacyRedirect('/view/abc-123')).toBe('/id/abc-123');
  });
  it('ignore un fragment inconnu', () => {
    expect(legacyRedirect('/autre')).toBeNull();
  });
});
