// Display labels only: stored values and permissions stay unchanged.
const labels: Record<string, string> = {
  'dica-mulheres': 'Dicas Gospel para Mulheres', sermon_polls: 'Votações de temas', sermon_votes: 'Participações em votações',
  todos: 'Todas as solicitações', oracao: 'Oração', batismo: 'Batismo',
  contato: 'Contato', acompanhamento: 'Acompanhamento pastoral',
  privacidade: 'Privacidade', servir: 'Quero servir', recebido: 'Recebido',
  em_acompanhamento: 'Em acompanhamento', concluido: 'Concluído',
  pendente: 'Aguardando confirmação', ativo: 'Ativo', desligado: 'Desligado',
  estudo: 'Estudo bíblico', devocional: 'Devocional', ebook: 'Livro digital',
  playlist: 'Lista de músicas', plano: 'Plano de leitura', pregacao: 'Pregação',
  evento: 'Evento', ministerio: 'Ministério', projeto: 'Projeto',
  banner: 'Destaque da página inicial', historia: 'História', lideranca: 'Liderança', social: 'Ação social', aviso: 'Aviso',
  galeria:'Galeria de Fotos', 'pao-diario':'Pão Diário', versiculo:'Versículo do Dia', campanha:'Campanha principal',
  testimony_submissions: 'Testemunhos em revisão', published_testimonies: 'Testemunhos publicados', aprovado: 'Aprovado', recusado: 'Recusado', retirado: 'Retirado',
  receita: 'Entrada', despesa: 'Saída',
  INSERT: 'Adicionado', UPDATE: 'Atualizado', DELETE: 'Excluído',
  member_records: 'Cadastro de membros', ministry_requests: 'Solicitações',
  content_items: 'Conteúdos', financial_records: 'Finanças',
  membership_movements: 'Entradas e saídas de membros', action_plans: 'Planos de ação',
  site_settings: 'Informações do site', event_registrations: 'Inscrições',
  member_progress: 'Primeiros passos', user_roles: 'Permissões de acesso',
  member_questionnaires: 'Ficha cadastral complementar',
  confirmado:'Confirmado', membro:'Membro', visitante:'Visitante', EXPORT:'Relatório exportado', reports:'Relatórios', confirmed_ministries:'Vínculos ministeriais', performed_baptisms:'Batismos realizados', event_attendance:'Presenças',
};

export function portugueseLabel(value: string): string {
  return labels[value] ?? 'Não informado';
}