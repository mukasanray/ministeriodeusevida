type Banner = { kind: string; image_url: string; published: boolean; archived: boolean; publication_authorized: boolean; publish_at: string | null; end_at: string | null; display_order: number };
export function publishedBanners<T extends Banner>(items: T[], now: string) {
  return items.filter(x => ['banner','aviso'].includes(x.kind) && x.image_url && x.published && !x.archived && x.publication_authorized && (!x.publish_at || x.publish_at <= now) && (!x.end_at || x.end_at > now)).sort((a,b) => a.display_order - b.display_order);
}