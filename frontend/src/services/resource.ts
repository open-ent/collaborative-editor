import {
  CollaborativeEditorUpdate,
  CreateParameters,
  CreateResult,
  IResource,
  ResourceService,
  ResourceType,
  UpdateResult,
} from '@open-ent/client';

const APP = 'collaborativeeditor';
const RESOURCE = 'collaborativeeditor';

/**
 * Service de ressource du Pad pour l'explorateur embarqué.
 *
 * Reprend celui du socle (`@open-ent/client`), à une différence près : l'adresse de consultation.
 * Le socle ouvre `/collaborativeeditor#/view/:id` (route AngularJS) ; ici on ouvre directement la page
 * React `/collaborativeeditor/id/:id`. Les liens anciens restent valides : la racine les redirige.
 */
export class CollaborativeEditorResourceService extends ResourceService {
  async create(parameters: CreateParameters): Promise<CreateResult> {
    const { name, description, thumbnail, folder } = parameters;
    const thumbnailPath = thumbnail ? await this.getThumbnailPath(thumbnail) : '';
    const res = await this.http.post<CreateResult>('/collaborativeeditor', {
      name,
      description,
      thumbnail: thumbnailPath,
      folder,
    });
    this.checkHttpResponse(res);
    return res;
  }

  async update(parameters: CollaborativeEditorUpdate): Promise<UpdateResult> {
    const { name, description, thumbnail, entId } = parameters;
    const thumbnailPath = await this.getThumbnailPath(thumbnail);
    const res = await this.http.put<IResource>(`/collaborativeeditor/${entId}`, {
      name,
      description,
      thumbnail: thumbnailPath,
    });
    this.checkHttpResponse(res);
    return { thumbnail: thumbnailPath, entId } as UpdateResult;
  }

  getResourceType(): ResourceType {
    return RESOURCE;
  }

  getApplication(): string {
    return APP;
  }

  getFormUrl(): string {
    // Création et propriétés passent par la fenêtre de l'explorateur (ResourceModal).
    throw new Error('Method not implemented.');
  }

  getViewUrl(resourceId: string): string {
    return `/collaborativeeditor/id/${resourceId}`;
  }

  getPrintUrl(): string {
    throw new Error('Method not implemented.');
  }

  getEditUrl(): string {
    throw new Error('Method not implemented.');
  }

  getExportUrl(): string {
    throw new Error('Method not implemented.');
  }
}

// Remplace l'enregistrement du socle pour ce type (même clé application/type).
ResourceService.register(
  { application: APP, resourceType: RESOURCE },
  (context) => new CollaborativeEditorResourceService(context),
);
