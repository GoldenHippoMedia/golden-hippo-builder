import { BuilderContent } from '@builder.io/sdk';
import {
  BuilderBrandConfigContent,
  BuilderOfferFlowContent,
  BuilderTabAccessContent,
  TabAccessGrant,
} from '@goldenhippo/builder-cart-schemas';
import { ExtendedApplicationContext } from '../interfaces/application-context.interface';
import { pluginId, TAB_ACCESS_MODEL } from '../constants';

interface FetchContentRequest {
  modelName: string;
  limit: number;
  bustCache?: boolean;
  /**
   * When true, fetch without resolving localization so localized fields are
   * returned as raw LocalizedValue objects (required for safe editing).
   */
  raw?: boolean;
  /**
   * When true, include the visual block tree (`data.blocks`) in the response.
   * Omitted by default because blocks are heavy and most consumers only need
   * meta fields; the accessibility audit needs them to inspect on-page content.
   */
  includeBlocks?: boolean;
}

class BuilderApi {
  private readonly authHeaders: Record<string, string>;
  private readonly apiKey: string;
  private readonly privateApiKey: string;
  private readonly context: ExtendedApplicationContext;

  constructor(context: ExtendedApplicationContext) {
    this.authHeaders = context.user.authHeaders as Record<string, string>;
    this.apiKey = context.user.apiKey;
    this.context = context;

    // @ts-expect-error incomplete types — organization is a MobX observable, plugins is a Map
    const pluginSettings = context.user.organization?.value?.settings?.plugins?.get(pluginId);
    this.privateApiKey = (pluginSettings?.get('privateApiKey') as string) ?? '';
  }

  async getBrandConfig(): Promise<BuilderBrandConfigContent[]> {
    return this.fetchContent<BuilderBrandConfigContent>({
      modelName: 'gh-brand-config',
      limit: 10,
      bustCache: true,
    });
  }

  async createBrandConfig(name: string): Promise<BuilderContent> {
    return this.context.createContent('gh-brand-config', {
      name,
      published: 'draft',
      data: {},
    } as Partial<BuilderContent>);
  }

  async saveBrandConfig(entryId: string, data: Record<string, any>): Promise<void> {
    const resp = await fetch(`https://builder.io/api/v1/write/gh-brand-config/${entryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.privateApiKey}`,
      },
      body: JSON.stringify({ data }),
    });
    if (!resp.ok) {
      const body = await resp.text();
      throw new Error(`Failed to save brand config: ${resp.status} ${body}`);
    }
  }

  async getOfferFlows(): Promise<BuilderOfferFlowContent[]> {
    return this.getModelEntries<BuilderOfferFlowContent>('offer-flow', {
      bustCache: true,
      limit: 200,
    });
  }

  async createOfferFlow(
    name: string,
    conditions: NonNullable<BuilderOfferFlowContent['data']>['conditions'] = [],
  ): Promise<BuilderContent> {
    return this.context.createContent('offer-flow', {
      name,
      published: 'draft',
      data: { name, active: true, isDefault: false, priority: 0, steps: [], conditions },
    } as Partial<BuilderContent>);
  }

  async duplicateOfferFlow(source: BuilderOfferFlowContent, name: string): Promise<BuilderContent> {
    const data = JSON.parse(JSON.stringify(source.data ?? {}));
    data.name = name;
    data.isDefault = false;
    // A copy starts as a plain flow — it doesn't inherit the source's split test (variations aren't copied).
    delete data.splitTest;
    return this.context.createContent('offer-flow', {
      name,
      published: 'draft',
      data,
    } as Partial<BuilderContent>);
  }

  async saveOfferFlow(entryId: string, data: Record<string, any>): Promise<void> {
    await this.patchOfferFlow(entryId, { data });
  }

  /**
   * PATCH any part of an offer-flow entry through the Write API (`data`, `testRatio`, `variations`). Split test
   * changes go live immediately, which is why the `splitTest.status` marker gates whether variations are served.
   */
  async patchOfferFlow(entryId: string, body: Record<string, any>): Promise<void> {
    const resp = await fetch(`https://builder.io/api/v1/write/offer-flow/${entryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.privateApiKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Failed to save offer flow: ${resp.status} ${text}`);
    }
  }

  async getTabAccess(): Promise<BuilderTabAccessContent | null> {
    const entries = await this.fetchContent<BuilderTabAccessContent>({
      modelName: TAB_ACCESS_MODEL,
      limit: 1,
      bustCache: true,
    });
    return entries[0] ?? null;
  }

  async saveTabAccess(grants: TabAccessGrant[], existingId?: string): Promise<string> {
    let entryId = existingId;
    if (!entryId) {
      const created = await this.context.createContent(TAB_ACCESS_MODEL, {
        name: 'Tab Access',
        published: 'published',
        data: { grants },
      } as Partial<BuilderContent>);
      entryId = created.id;
      if (!entryId) {
        throw new Error('Failed to create tab-access entry: no id returned.');
      }
      return entryId;
    }

    const resp = await fetch(`https://builder.io/api/v1/write/${TAB_ACCESS_MODEL}/${entryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.privateApiKey}`,
      },
      body: JSON.stringify({ data: { grants } }),
    });
    if (!resp.ok) {
      const body = await resp.text();
      throw new Error(`Failed to save tab access: ${resp.status} ${body}`);
    }
    return entryId;
  }

  async listUsers(): Promise<{ id: string; email: string; name?: string; role?: string }[]> {
    const query = `{ users { id name email role } }`;
    const resp = await fetch('https://cdn.builder.io/api/v2/admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.privateApiKey}`,
      },
      body: JSON.stringify({ query }),
    });
    if (!resp.ok) {
      const body = await resp.text();
      throw new Error(`Failed to fetch users: ${resp.status} ${body}`);
    }
    const json = await resp.json();
    if (json.errors?.length) {
      throw new Error(`GraphQL error: ${json.errors[0].message}`);
    }
    return (json?.data?.users ?? [])
      .filter((u: any) => u?.email)
      .map((u: any) => ({ id: u.id, email: u.email, name: u.name ?? undefined, role: u.role ?? undefined }));
  }

  async listAssets(): Promise<{ id: string; name: string; url: string; type: string }[]> {
    // First try: introspect the assets field to find correct args
    const query = `{ assets { id name url type } }`;
    const resp = await fetch('https://cdn.builder.io/api/v2/admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.privateApiKey}`,
      },
      body: JSON.stringify({ query }),
    });
    if (!resp.ok) {
      const body = await resp.text();
      throw new Error(`Failed to fetch assets: ${resp.status} ${body}`);
    }
    const json = await resp.json();
    if (json.errors?.length) {
      throw new Error(`GraphQL error: ${json.errors[0].message}`);
    }
    const assets = json?.data?.assets ?? [];
    return assets
      .filter((a: any) => a.type?.startsWith('image/'))
      .map((a: any) => ({ id: a.id, name: a.name ?? a.id, url: a.url, type: a.type }));
  }

  async getModelEntries<T extends BuilderContent = BuilderContent>(
    modelName: string,
    options?: { bustCache?: boolean; raw?: boolean; limit?: number; includeBlocks?: boolean },
  ): Promise<T[]> {
    return this.fetchContent<T>({
      modelName,
      limit: options?.limit ?? 100,
      bustCache: options?.bustCache ?? false,
      raw: options?.raw ?? false,
      includeBlocks: options?.includeBlocks ?? false,
    });
  }

  async saveProduct(productId: string, data: Record<string, any>): Promise<void> {
    await this.patchEntry('product', productId, data);
  }

  private async patchEntry(model: string, entryId: string, data: Record<string, any>): Promise<void> {
    const resp = await fetch(`https://builder.io/api/v1/write/${model}/${entryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.privateApiKey}`,
      },
      body: JSON.stringify({ data }),
    });
    if (!resp.ok) {
      const body = await resp.text();
      throw new Error(`Failed to save ${model}: ${resp.status} ${body}`);
    }
  }

  private async fetchContent<T extends BuilderContent = BuilderContent>(request: FetchContentRequest): Promise<T[]> {
    const { modelName, limit = 20, bustCache = false, raw = false, includeBlocks = false } = request;
    const content: T[] = [];
    let offset = 0;
    // Without `raw`, resolve localization to en-US (display-only consumers). With
    // `raw`, omit the locale param so localized fields stay as LocalizedValue
    // objects that can be edited per-locale without clobbering other locales.
    // `data.blocks` (the heavy visual tree) is omitted unless a consumer opts in.
    const omit = includeBlocks ? '' : '&omit=data.blocks';
    let baseUrl = `https://cdn.builder.io/api/v3/content/${modelName}?apiKey=${this.apiKey}&includeUnpublished=true${omit}&limit=${Math.min(limit, 100)}`;
    if (!raw) {
      baseUrl += `&locale=en-US`;
    }
    if (bustCache) {
      baseUrl += `&cachebust=true`;
    }

    console.info(`[Hippo Commerce] Fetching ${modelName}`);
    const initialResp = await fetch(baseUrl, { headers: this.authHeaders });
    const initialJson = await initialResp.json();
    const initialResults: T[] = Array.isArray(initialJson) ? initialJson : (initialJson?.results ?? []);
    content.push(...initialResults);

    let lastCount = initialResults.length;
    while (content.length < limit && lastCount > 0) {
      offset = content.length;
      const resp = await fetch(`${baseUrl}&offset=${offset}`, { headers: this.authHeaders });
      const json = await resp.json();
      const results: T[] = Array.isArray(json) ? json : (json?.results ?? []);
      content.push(...results);
      lastCount = results.length;
    }

    console.info(`[Hippo Commerce] Fetched ${content.length} ${modelName} entries`);
    return content;
  }
}

export default BuilderApi;
