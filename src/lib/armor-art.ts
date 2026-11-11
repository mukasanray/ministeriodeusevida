import base from '@/assets/armor-base.png';
import reference from '@/assets/armor-complete.png';
import helmet from '@/assets/armor-layer-capacete.png';
import chest from '@/assets/armor-layer-couraca.png';
import belt from '@/assets/armor-layer-cinto.png';
import bootLeft from '@/assets/armor-layer-bota-esquerda.png';
import bootRight from '@/assets/armor-layer-bota-direita.png';
import shield from '@/assets/armor-layer-escudo.png';
import sword from '@/assets/armor-layer-espada.png';
import helmetThumb from '@/assets/armor-thumb-capacete.png';
import chestThumb from '@/assets/armor-thumb-couraca.png';
import beltThumb from '@/assets/armor-thumb-cinto.png';
import bootLeftThumb from '@/assets/armor-thumb-bota-esquerda.png';
import bootRightThumb from '@/assets/armor-thumb-bota-direita.png';
import shieldThumb from '@/assets/armor-thumb-escudo.png';
import swordThumb from '@/assets/armor-thumb-espada.png';

export const ARMOR_BASE = base;
export const ARMOR_REFERENCE = reference;
// All equipment retains the master's 1024 × 1536 canvas and pixel positions.
export const ARMOR_ART: Record<string, { layer: string; thumbnail: string } | undefined> = {
  capacete: { layer: helmet, thumbnail: helmetThumb },
  couraca: { layer: chest, thumbnail: chestThumb },
  cinto: { layer: belt, thumbnail: beltThumb },
  'bota-esquerda': { layer: bootLeft, thumbnail: bootLeftThumb },
  'bota-direita': { layer: bootRight, thumbnail: bootRightThumb },
  escudo: { layer: shield, thumbnail: shieldThumb },
  espada: { layer: sword, thumbnail: swordThumb },
};