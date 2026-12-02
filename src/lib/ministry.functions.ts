import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { requestSchema } from './validation';
import { readAllRows } from './pagination';
import {editorialBucket,editorialPath} from './editorial-media';

export const getPublicMinistry = createServerFn({ method: 'GET' }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error('O serviço está temporariamente indisponível.');
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [settings, content, testimonies] = await Promise.all([
    client.from('site_settings').select('key,value'),
    client.from('content_items').select('*').eq('published', true).eq('archived',false).order('display_order').order('created_at', { ascending: false }),
    client.from('published_testimonies').select('*').order('published_at',{ascending:false}).limit(60),
  ]);
  if (settings.error || content.error || testimonies.error) {
    // Keep public pages usable while the backend is unavailable instead of blanking the app.
    console.error('getPublicMinistry unavailable', settings.error?.message ?? content.error?.message ?? testimonies.error?.message);
    return { settings: [], content: [], testimonies: [], unavailable: true as const };
  }
  const resolved=await Promise.all((content.data??[]).map(async item=>{
    const resolve=async(value:string)=>{const path=editorialPath(value);if(!path)return value;const signed=await client.storage.from(editorialBucket).createSignedUrl(path,300);if(signed.error)return '';const parsed=new URL(signed.data.signedUrl);const browserOrigin=new URL(value).origin;return browserOrigin+parsed.pathname+parsed.search;};
    return {...item,image_url:await resolve(item.image_url),media_url:await resolve(item.media_url)};
  }));
  return { settings: settings.data ?? [], content: resolved, testimonies: testimonies.data ?? [], unavailable: false as const };
});

export const submitMinistryRequest = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => requestSchema.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const request = getRequest();
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    // This public write never accepts a client-provided owner or status.
    let userId: string | null = null;
    const authorization = request.headers.get('authorization');
    if (authorization?.startsWith('Bearer ')) {
      const { data: auth, error } = await supabaseAdmin.auth.getUser(authorization.slice(7));
      if (error) throw new Error('Sua sessão expirou. Entre novamente.');
      userId = auth.user?.id ?? null;
    }
    // Only verified identity or deployment-provided peer information controls the limit.
    const peer = request.headers.get('cf-connecting-ip') ?? 'unresolved';
    const fingerprintBytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(userId ? `user:${userId}` : `peer:${peer}`));
    const fingerprint = Array.from(new Uint8Array(fingerprintBytes), (b) => b.toString(16).padStart(2, '0')).join('');
    const reserved = await supabaseAdmin.rpc('reserve_submission', { _fingerprint: fingerprint });
    if (reserved.error || !reserved.data) throw new Error('Aguarde um minuto antes de enviar outro pedido.');
    const details = data.kind === 'oracao' ? {
      situations: data.situations, other_situation: data.other_situation,
      address: data.anonymous ? '' : data.address, prayer_names: data.prayer_names,
      request_for: data.request_for, request_types: data.request_types, share_with: data.share_with,
    } : null;
    const composedMessage = data.kind === 'oracao'
      ? [
          data.situations.length ? `Situações: ${data.situations.map(s => s === 'Outro' && data.other_situation ? `Outro (${data.other_situation})` : s).join('; ')}` : '',
          data.message,
        ].filter(Boolean).join('\n\n')
      : data.message;
    const { error } = await supabaseAdmin.from('ministry_requests').insert({
      kind: data.kind, name: data.anonymous ? '' : data.name,
      contact: data.anonymous ? '' : data.contact, category: data.category,
      message: composedMessage, anonymous: data.anonymous, consent: true,
      user_id: data.anonymous ? null : userId,
      details,
    });
    if (error) throw new Error('Não foi possível enviar. Tente novamente em alguns instantes.');
    return { success: true };
  });

export const getPastorOverview = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { data: allowed, error } = await context.supabase.rpc('is_pastor');
    if (error || !allowed) throw new Error('Acesso exclusivo da liderança, com verificação em duas etapas.');
    const [members, requests, content, audit, registrations, movements, finances, plans, questionnaires, ministries, baptisms, attendance] = await Promise.all([
      readAllRows((from,to) => context.supabase.from('member_records').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('ministry_requests').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('content_items').select('*').order('id').range(from,to)),
      context.supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100),
      readAllRows((from,to) => context.supabase.from('event_registrations').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('membership_movements').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('financial_records').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('action_plans').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('member_questionnaires').select('*').order('user_id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('confirmed_ministries').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('performed_baptisms').select('*').order('id').range(from,to)),
      readAllRows((from,to) => context.supabase.from('event_attendance').select('*').order('id').range(from,to)),
    ]);
    if (members.error || requests.error || content.error || audit.error || registrations.error || movements.error || finances.error || plans.error || questionnaires.error || ministries.error || baptisms.error || attendance.error) throw new Error('Não foi possível carregar a gestão.');
    return { members: members.data ?? [], requests: requests.data ?? [], content: content.data ?? [], audit: audit.data ?? [], registrations: registrations.data ?? [], movements: movements.data ?? [], finances: finances.data ?? [], plans: plans.data ?? [], questionnaires: questionnaires.data ?? [], ministries:ministries.data??[], baptisms:baptisms.data??[], attendance:attendance.data??[] };
  });