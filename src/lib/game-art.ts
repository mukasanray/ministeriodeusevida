/**
 * Artes 3D originais dos jogos bíblicos (Espaço Kids).
 * Centraliza os assets gerados para que cada jogo use ilustrações reais
 * em vez de emojis ou ícones genéricos.
 */
import artArca from "@/assets/art-arca.png";
import artArcoiris from "@/assets/art-arcoiris.png";
import artBarco from "@/assets/art-barco.png";
import artBiblia from "@/assets/art-biblia.png";
import artCajado from "@/assets/art-cajado.png";
import artCalcados from "@/assets/art-calcados.png";
import artCapacete from "@/assets/art-capacete.png";
import artCartaVerso from "@/assets/art-carta-verso.png";
import artCavalo from "@/assets/art-cavalo.png";
import artCinto from "@/assets/art-cinto.png";
import artCoracao from "@/assets/art-coracao.png";
import artCordeiro from "@/assets/art-cordeiro.png";
import artCoroa from "@/assets/art-coroa.png";
import artCouraca from "@/assets/art-couraca.png";
import artCruz from "@/assets/art-cruz.png";
import artElefante from "@/assets/art-elefante.png";
import artEscudo from "@/assets/art-escudo.png";
import artEspada from "@/assets/art-espada.png";
import artEstrela from "@/assets/art-estrela.png";
import artFlor from "@/assets/art-flor.png";
import artGirafa from "@/assets/art-girafa.png";
import artGolias from "@/assets/art-golias.png";
import artLeao from "@/assets/art-leao.png";
import artPao from "@/assets/art-pao.png";
import artPato from "@/assets/art-pato.png";
import artPeixinho from "@/assets/art-peixinho.png";
import artPomba from "@/assets/art-pomba.png";
import artSol from "@/assets/art-sol.png";
import artTartaruga from "@/assets/art-tartaruga.png";
import artTrigo from "@/assets/art-trigo.png";
import artUvas from "@/assets/art-uvas.png";
import artVela from "@/assets/art-vela.png";

import bgArca from "@/assets/bg-arca.jpg";
import bgDavi from "@/assets/bg-davi.jpg";
import bgJonas from "@/assets/bg-jonas.jpg";
import bgMoises from "@/assets/bg-moises.jpg";
import bgNatal from "@/assets/bg-natal.jpg";
import bgPastor from "@/assets/bg-pastor.jpg";

export type GameArtId =
  | "arca"
  | "arcoiris"
  | "barco"
  | "biblia"
  | "cajado"
  | "calcados"
  | "capacete"
  | "carta-verso"
  | "cavalo"
  | "cinto"
  | "coracao"
  | "cordeiro"
  | "coroa"
  | "couraca"
  | "cruz"
  | "elefante"
  | "escudo"
  | "espada"
  | "estrela"
  | "flor"
  | "girafa"
  | "golias"
  | "leao"
  | "pao"
  | "pato"
  | "peixinho"
  | "pomba"
  | "sol"
  | "tartaruga"
  | "trigo"
  | "uvas"
  | "vela";

export const GAME_ART: Record<GameArtId, string> = {
  arca: artArca,
  arcoiris: artArcoiris,
  barco: artBarco,
  biblia: artBiblia,
  cajado: artCajado,
  calcados: artCalcados,
  capacete: artCapacete,
  "carta-verso": artCartaVerso,
  cavalo: artCavalo,
  cinto: artCinto,
  coracao: artCoracao,
  cordeiro: artCordeiro,
  coroa: artCoroa,
  couraca: artCouraca,
  cruz: artCruz,
  elefante: artElefante,
  escudo: artEscudo,
  espada: artEspada,
  estrela: artEstrela,
  flor: artFlor,
  girafa: artGirafa,
  golias: artGolias,
  leao: artLeao,
  pao: artPao,
  pato: artPato,
  peixinho: artPeixinho,
  pomba: artPomba,
  sol: artSol,
  tartaruga: artTartaruga,
  trigo: artTrigo,
  uvas: artUvas,
  vela: artVela,
};

export type GameBgId = "arca" | "davi" | "jonas" | "moises" | "natal" | "pastor";

export const GAME_BACKGROUNDS: Record<GameBgId, string> = {
  arca: bgArca,
  davi: bgDavi,
  jonas: bgJonas,
  moises: bgMoises,
  natal: bgNatal,
  pastor: bgPastor,
};

/** Verso ilustrado das cartas (memória e paciência). */
export const CARD_BACK_ART: GameArtId = "carta-verso";

/** Fundo ilustrado da cena da Arca de Noé. */
export const NOAH_SCENE_BG: GameBgId = "arca";

/** Resolve uma arte pelo ID, com fallback seguro. */
export function gameArt(id: string | undefined): string | undefined {
  if (!id) return undefined;
  return GAME_ART[id as GameArtId];
}

/** Resolve um fundo pelo ID, com fallback seguro. */
export function gameBackground(id: string | undefined): string | undefined {
  if (!id) return undefined;
  return GAME_BACKGROUNDS[id as GameBgId];
}
