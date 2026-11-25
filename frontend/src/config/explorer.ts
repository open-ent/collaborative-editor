import { AppParams } from '@open-ent/explorer/lib';

import { CollaborativeEditorResourceService } from '~/services/resource';

const CONTROLLER = 'net.atos.entng.collaborativeeditor.controllers.CollaborativeEditorController';

/** Droits de workflow (clés en points, comme dans la session). */
export const workflows = {
  view: `${CONTROLLER}|view`,
  list: `${CONTROLLER}|list`,
  create: `${CONTROLLER}|create`,
};

/** Même configuration que l'ancienne vue collaborativeeditor-explorer.html (explorateur du springboard). */
export const explorerConfig: AppParams = {
  app: 'collaborativeeditor',
  types: ['collaborativeeditor'],
  service: CollaborativeEditorResourceService,
  filters: [
    { id: 'owner', defaultValue: true },
    { id: 'public', defaultValue: false },
    { id: 'shared', defaultValue: true },
  ],
  orders: [
    { id: 'name', defaultValue: 'asc', i18n: 'explorer.sorts.name' },
    { id: 'updatedAt', i18n: 'explorer.sorts.updatedat' },
  ],
  actions: [
    { id: 'open', workflow: workflows.view, target: 'actionbar', right: 'read' },
    { id: 'share', workflow: workflows.view, target: 'actionbar', right: 'manager' },
    { id: 'edit', workflow: workflows.view, target: 'actionbar', right: 'manager' },
    { id: 'create', workflow: workflows.create, target: 'tree' },
    { id: 'copy', workflow: workflows.view, target: 'actionbar', right: 'read' },
    { id: 'move', workflow: workflows.view, target: 'actionbar', right: 'read' },
    { id: 'delete', workflow: workflows.view, target: 'actionbar', right: 'read' },
  ],
  trashActions: [
    { id: 'restore', available: true, target: 'actionbar', workflow: '', right: 'manager' },
    { id: 'delete', available: true, target: 'actionbar', workflow: '', right: 'manager' },
  ],
};
