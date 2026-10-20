import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function VisitMetrics() {
  const q = useQuery({
    queryKey: ['page-visits'],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      const { data, error } = await supabase.from('page_visits').select('day,path,visits').gte('day', since).order('day', { ascending: false }).limit(1000);
      if (error) throw error;
      return data;
    },
  });
  if (q.isPending) return <p>Carregando visitas...</p>;
  if (q.error) return <p className="form-status error" role="alert">Não foi possível carregar as visitas.</p>;
  const rows = q.data;
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const sum = (f: (r: (typeof rows)[number]) => boolean) => rows.filter(f).reduce((a, r) => a + r.visits, 0);
  const week = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const byDay = new Map<string, number>(); const byPath = new Map<string, number>();
  for (const r of rows) { byDay.set(r.day, (byDay.get(r.day) ?? 0) + r.visits); byPath.set(r.path, (byPath.get(r.path) ?? 0) + r.visits); }
  const max = Math.max(1, ...byDay.values());
  return <section>
    <h2 className="section-title">Veja quem visita o seu App</h2>
    <p className="section-copy">Somente totais anônimos de páginas abertas. Nenhum visitante é identificado.</p>
    <div className="flex flex-wrap gap-4 my-6">{[['Hoje', sum(r => r.day === today)], ['Últimos 7 dias', sum(r => r.day >= week)], ['Últimos 30 dias', sum(() => true)]].map(([l, v]) => <div key={l} className="form-panel"><div className="eyebrow">{l}</div><strong className="text-3xl">{v}</strong></div>)}</div>
    <h3>Visitas por dia</h3>
    <ul className="space-y-1 mb-8">{[...byDay].map(([d, v]) => <li key={d} className="flex items-center gap-3"><span className="w-24 text-sm">{d.split('-').reverse().join('/')}</span><span className="h-3 bg-primary rounded" style={{ width: `${(v / max) * 60}%` }} /><span className="text-sm">{v}</span></li>)}</ul>
    <h3>Páginas mais visitadas</h3>
    <div className="data-scroll"><table className="data-table"><thead><tr><th>Página</th><th>Visitas</th></tr></thead><tbody>{[...byPath].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([p, v]) => <tr key={p}><td>{p}</td><td>{v}</td></tr>)}</tbody></table></div>
    {!rows.length && <p className="empty-state">Ainda não há visitas registradas.</p>}
  </section>;
}
