type AuthFailure = { code?: string | undefined; status?: number | undefined; reasons?: string[] | undefined };
export function authFailureMessage(error: AuthFailure, action: 'signup' | 'login' | 'reset'): string {
  if (error.code === 'weak_password' && error.reasons?.includes('pwned')) return 'Esta senha aparece em listas públicas de senhas vazadas e não pode ser usada. Crie uma senha diferente, com pelo menos 12 caracteres, misturando palavras, números e símbolos.';
  if (error.code === 'weak_password') return 'Esta senha não atende aos requisitos de segurança. Escolha uma senha mais forte com pelo menos 12 caracteres.';
  if (error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit' || error.status === 429) return 'Muitas tentativas em pouco tempo. Aguarde alguns minutos antes de tentar novamente.';
  if (error.code === 'email_not_confirmed') return 'Confirme seu e-mail pelo link recebido antes de entrar. Confira também a pasta de spam.';
  if (error.code === 'user_already_exists' || error.code === 'email_exists') return 'Este e-mail já possui uma conta. Use Entrar ou Esqueci minha senha para recuperar o acesso.';
  if (error.code === 'signup_disabled' || error.code === 'email_provider_disabled') return 'O cadastro por e-mail está indisponível neste momento. Tente novamente mais tarde.';
  if (error.status && error.status >= 500) return 'O serviço de acesso está temporariamente indisponível. Seus campos foram mantidos; tente novamente mais tarde.';
  return action === 'signup' ? 'Não foi possível criar a conta agora. Se já se cadastrou com este e-mail, use Entrar ou Esqueci minha senha. Caso contrário, tente novamente.' : action === 'login' ? 'Confira seu e-mail e senha. Se acabou de se cadastrar, confirme o e-mail primeiro.' : 'Não foi possível enviar as instruções agora. Aguarde alguns minutos e tente novamente.';
}