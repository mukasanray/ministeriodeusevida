// Display labels only: stored values and permissions stay unchanged.
const labels: Record<string, string> = {
  todos: 'Todas as solicitações', oracao: 'Oração', batismo: 'Batismo',
  contato: 'Contato', acompanhamento: 'Acompanhamento pastoral',
  privacidade: 'Privacidade', servir: 'Quero servir', recebido: 'Recebido',
  em_acompanhamento: 'Em acompanhamento', concluido: 'Concluído',
  pendente: 'Aguardando confirmação', ativo: 'Ativo', desligado: 'Desligado',
  estudo: 'Estudo bíblico', devocional: 'Devocional', ebook: 'Livro digital',
  playlist: 'Lista de músicas', plano: 'Plano de leitura', pregacao: 'Pregação',
  evento: 'Evento', ministerio: 'Ministério', projeto: 'Projeto',
  receita: 'Entrada', despesa: 'Saída',
  planejado: 'Planejado', em_andamento: 'Em andamento', celulas: 'Células',
  membro: 'Membro', visitante: 'Visitante',
  INSERT: 'Adicionado', UPDATE: 'Atualizado', DELETE: 'Excluído',
  member_records: 'Cadastro de membros', ministry_requests: 'Solicitações',
  content_items: 'Conteúdos', financial_records: 'Finanças',
  membership_movements: 'Entradas e saídas de membros', action_plans: 'Planos de ação',
  site_settings: 'Informações do site', event_registrations: 'Inscrições',
  member_progress: 'Primeiros passos', user_roles: 'Permissões de acesso',
};

export function portugueseLabel(value: string): string {
  return labels[value] ?? 'Não informado';
}