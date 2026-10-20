// Passagens da Almeida Revista e Corrigida (ARC). Escolha estável por dia no fuso de São Paulo.
export const dailyVerses = [
  { body: 'O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti e tenha misericórdia de ti.', ref: 'Números 6:24-25' },
  { body: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.', ref: 'Provérbios 3:5' },
  { body: 'Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas.', ref: 'Provérbios 3:6' },
  { body: 'O Senhor é o meu pastor; nada me faltará.', ref: 'Salmos 23:1' },
  { body: 'Posso todas as coisas naquele que me fortalece.', ref: 'Filipenses 4:13' },
  { body: 'E, se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente e o não lança em rosto; e ser-lhe-á dada.', ref: 'Tiago 1:5' },
  { body: 'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.', ref: 'Salmos 37:5' },
  { body: 'Confia ao Senhor as tuas obras, e teus pensamentos serão estabelecidos.', ref: 'Provérbios 16:3' },
  { body: 'Não temas, porque eu sou contigo; não te assombres, porque eu sou teu Deus; eu te esforço, e te ajudo, e te sustento com a destra da minha justiça.', ref: 'Isaías 41:10' },
  { body: 'E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus, daqueles que são chamados por seu decreto.', ref: 'Romanos 8:28' },
  { body: 'O temor do Senhor é o princípio da sabedoria, e a ciência do Santo, a prudência.', ref: 'Provérbios 9:10' },
  { body: 'Porque eu bem sei os pensamentos que penso de vós, diz o Senhor; pensamentos de paz e não de mal, para vos dar o fim que esperais.', ref: 'Jeremias 29:11' },
];
export function verseForDate(date: Date) {
  const key = date.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const day = Math.floor(Date.parse(`${key}T00:00:00Z`) / 86400000);
  return dailyVerses[((day * 7) % dailyVerses.length + dailyVerses.length) % dailyVerses.length]!;
}
