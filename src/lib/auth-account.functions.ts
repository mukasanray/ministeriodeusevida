import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { newPasswordSchema, signupSchema } from './auth-flow';

type AuthResult = { ok: boolean; code?: string | undefined; status?: number | undefined; reasons?: string[] | undefined };

function authEnv() {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('O serviço de acesso está temporariamente indisponível.');
  return { url, key };
}

async function failure(response: Response): Promise<AuthResult> {
  const body = await response.json().catch(() => ({})) as { error_code?: string; code?: string | number; weak_password?: { reasons?: string[] } };
  return { ok: false, status: response.status, code: body.error_code ?? (typeof body.code === 'string' ? body.code : undefined), reasons: body.weak_password?.reasons };
}

const redirectSchema = z.string().url().max(300).refine(value => {
  const url = new URL(value);
  return url.pathname === '/auth' && (url.protocol === 'https:' || url.hostname === 'localhost');
}, 'Endereço de retorno inválido.');

const registerInput = z.object({ fields: signupSchema, redirectTo: redirectSchema });

/** Creates an email/password account only after the server re-checks the 8–12 character rule. */
export const registerAccount = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => registerInput.parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { url, key } = authEnv();
    const response = await fetch(`${url}/auth/v1/signup?redirect_to=${encodeURIComponent(data.redirectTo)}`, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: data.fields.email, password: data.fields.password, data: { full_name: data.fields.name } }),
    });
    if (!response.ok) return { ...(await failure(response)), alreadyExists: false, session: null };
    const body = await response.json() as { access_token?: string; refresh_token?: string; user?: { identities?: unknown[] }; identities?: unknown[] };
    const identities = body.user?.identities ?? body.identities;
    const session = body.access_token && body.refresh_token ? { access_token: body.access_token, refresh_token: body.refresh_token } : null;
    return { ok: true, alreadyExists: Array.isArray(identities) && identities.length === 0, session };
  });

/** Sets a new password for the signed-in (or recovery) session after the server re-checks the 8–12 character rule. */
export const updateAccountPassword = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => newPasswordSchema.parse(input))
  .handler(async ({ data }): Promise<AuthResult> => {
    setResponseHeader('Cache-Control', 'no-store');
    const { url, key } = authEnv();
    const authorization = getRequest().headers.get('authorization') ?? '';
    const response = await fetch(`${url}/auth/v1/user`, {
      method: 'PUT',
      headers: { apikey: key, Authorization: authorization, 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: data.password }),
    });
    return response.ok ? { ok: true } : failure(response);
  });
