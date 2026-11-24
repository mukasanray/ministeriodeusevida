import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { Check, ChevronDown, Vote } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { getPublicPolls, getMyPolls, castSermonVote } from '@/lib/weekly-participation.functions';
import { pollIsOpen, pollPercentages } from '@/lib/weekly-participation';
import { Button } from './ui/button';
import { SermonThemeEditor } from './sermon-theme-editor';

export function SermonVoting({ action = null }: { action?: ReactNode } = {}) {
  const get = useServerFn(getPublicPolls);
  const mine = useServerFn(getMyPolls);
  const vote = useServerFn(castSermonVote);
  const qc = useQueryClient();
  const [signed, setSigned] = useState(false);
  const [now, setNow] = useState(0);
  const [selection, setSelection] = useState<{ pollId: string; index: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sectionExpanded, setSectionExpanded] = useState(false);
  const submitting = useRef(false);
  const [confirmed, setConfirmed] = useState<{ pollId: string; index: number } | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(r => setSigned(Boolean(r.data.user)));
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const rows = useQuery({
    queryKey: ['sermon-polls', signed],
    queryFn: () => signed ? mine() : get(),
    refetchInterval: 15000,
  });
  const polls = rows.data?.filter(p => p.status !== 'draft') ?? [];
  const active = polls.find(p => pollIsOpen(p, now)) ?? polls[0];
  const demo = !active && !rows.isPending && !rows.error;
  const themes = active && Array.isArray(active.options)
    ? active.options.map(String)
    : ['Fé em tempos difíceis', 'Família nas mãos de Deus', 'O poder da oração'];
  const saved = active && 'vote' in active && typeof active.vote === 'number' ? active.vote : null;
  const own = saved ?? (confirmed?.pollId === active?.id ? confirmed?.index ?? null : null);
  const choice = selection?.pollId === active?.id ? selection?.index ?? null : null;
  const open = active ? pollIsOpen(active, now) : false;
  const counts = active?.counts;
  const percent = counts ? pollPercentages(counts) : [];

  return (
    <section className="weekly-voting" aria-labelledby="sermon-voting-heading">
      <div className="container-site">
        <div className="weekly-voting-bar">
          <button
            type="button"
            id="sermon-voting-heading"
            className="weekly-voting-section-toggle"
            aria-expanded={sectionExpanded}
            aria-controls="sermon-voting-content"
            onClick={() => {
              const next = !sectionExpanded;
              setSectionExpanded(next);
              if (!next) {
                setExpanded(false);
                setHistory(false);
              }
            }}
          >
            <span className="eyebrow">
              <Vote size={18} aria-hidden="true" />
              <span>PREGAÇÃO DA SEMANA{demo && ' · MODELO DE EXEMPLO'}</span>
            </span>
            <ChevronDown className={sectionExpanded ? 'rotate-180' : ''} aria-hidden="true" />
          </button>
          {action}
        </div>
        {sectionExpanded && (
          <div id="sermon-voting-content" className="weekly-voting-content">
            <div className="weekly-voting-intro">
              <h2 id="sermon-vote-title" className="section-title">
                Qual tema você gostaria de ouvir na próxima pregação?
              </h2>
            </div>
            <Button
              type="button"
              variant="outline"
              className="weekly-voting-toggle"
              aria-expanded={expanded}
              aria-controls="sermon-voting-panel"
              onClick={() => setExpanded(value => !value)}
            >
              {expanded ? 'Recolher votação' : 'Ver temas e votação'}
              <ChevronDown className={expanded ? 'rotate-180' : ''} aria-hidden="true" />
            </Button>
            {expanded && (
          <div id="sermon-voting-panel" className="weekly-voting-details">
            {active && (
              <p className="text-sm text-muted-foreground">
                <strong>
                  {open
                    ? 'Votação aberta'
                    : now >= Date.parse(active.closes_at) || active.status === 'closed'
                      ? 'Votação encerrada'
                      : 'Abertura programada'}
                </strong>
                {' · '}
                {new Date(active.opens_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
                {' até '}
                {new Date(active.closes_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
              </p>
            )}
            {rows.isPending ? (
              <p>Carregando votação…</p>
            ) : rows.error ? (
              <p role="alert">
                Não foi possível carregar a votação.{' '}
                <Button variant="outline" onClick={() => rows.refetch()}>Tentar novamente</Button>
              </p>
            ) : (
              <>
                <div className="weekly-theme-grid" role="group" aria-labelledby="sermon-vote-title">
                  {themes.map((theme, i) => (
                    <label key={`${active?.id ?? 'demo'}-${i}`} className="weekly-theme">
                      <span className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="sermon-theme"
                          aria-label={theme}
                          checked={(own ?? choice) === i}
                          disabled={demo || !open || own !== null || busy || !signed}
                          onChange={() => {
                            if (active && open && own === null && !busy && signed) {
                              setSelection({ pollId: active.id, index: i });
                            }
                          }}
                        />
                        <strong>{theme}</strong>
                      </span>
                      {counts && (
                        <div className="mt-3">
                          <progress
                            max={100}
                            value={percent[i] ?? 0}
                            aria-label={`${theme}: ${percent[i] ?? 0}%`}
                          />
                          <p className="text-sm mt-2 mb-0">{percent[i]}% · {counts[i]} votos</p>
                        </div>
                      )}
                    </label>
                  ))}
                </div>
                {demo ? (
                  <p className="text-sm text-muted-foreground">
                    A liderança ainda não abriu uma votação. Nenhum voto está sendo registrado neste momento.
                  </p>
                ) : own !== null ? (
                  <p role="status" className="form-status">
                    <Check size={18} /> Sua participação está confirmada. Obrigado por votar!
                  </p>
                ) : open && !signed ? (
                  <Button asChild><Link to="/auth">Entrar para votar</Link></Button>
                ) : open && (
                  <Button
                    disabled={choice === null || busy}
                    onClick={async () => {
                      if (!active || choice === null || !open || own !== null || submitting.current) return;
                      submitting.current = true;
                      setBusy(true);
                      setMessage('');
                      try {
                        await vote({ data: { poll_id: active.id, option_index: choice } });
                        setConfirmed({ pollId: active.id, index: choice });
                        setMessage('Sua participação está confirmada. Obrigado por votar!');
                        await qc.invalidateQueries({ queryKey: ['sermon-polls'] });
                      } catch (error) {
                        setMessage(error instanceof Error ? error.message : 'Não foi possível votar.');
                      } finally {
                        submitting.current = false;
                        setBusy(false);
                      }
                    }}
                  >
                    <Vote />{busy ? 'Registrando…' : 'Confirmar meu voto'}
                  </Button>
                )}
                {active && !counts && (
                  <p className="text-sm text-muted-foreground mt-3">
                    {active.results_mode === 'after_close'
                      ? 'Resultados disponíveis no encerramento.'
                      : 'Resultados disponíveis após sua participação.'}
                  </p>
                )}
                {message && <p className="form-status" role="status">{message}</p>}
                <SermonThemeEditor poll={active} open={open} />
                {polls.length > 1 && (
                  <>
                    <Button variant="link" onClick={() => setHistory(!history)}>Votações anteriores</Button>
                    {history && polls.filter(p => p.id !== active?.id).map(p => (
                      <article key={p.id} className="content-card mt-4">
                        <h3>{p.title}</h3>
                        <p>
                          {new Date(p.closes_at).toLocaleDateString('pt-BR')} ·{' '}
                          {p.status === 'closed' || now >= Date.parse(p.closes_at) ? 'Encerrada' : 'Programada'}
                        </p>
                        {Array.isArray(p.options) && p.options.map((option, i) => (
                          <p key={i}>
                            {String(option)} {p.counts && `— ${p.counts[i]} votos (${pollPercentages(p.counts)[i]}%)`}
                          </p>
                        ))}
                      </article>
                    ))}
                  </>
                )}
              </>
            )}
          </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export { ServiceRotation } from './service-rotation';
