import base from '@/assets/armor-base.png';
import reference from '@/assets/armor-complete.png';
import helmet from '@/assets/armor-layer-capacete.png';
import chest from '@/assets/armor-layer-couraca.png';
import belt from '@/assets/armor-layer-cinto.png';
import sandals from '@/assets/armor-layer-calcados.png';
import shield from '@/assets/armor-layer-escudo.png';
import sword from '@/assets/armor-layer-espada.png';
import helmetThumb from '@/assets/armor-thumb-capacete.png';
import chestThumb from '@/assets/armor-thumb-couraca.png';
import beltThumb from '@/assets/armor-thumb-cinto.png';
import sandalsThumb from '@/assets/armor-thumb-calcados.png';
import shieldThumb from '@/assets/armor-thumb-escudo.png';
import swordThumb from '@/assets/armor-thumb-espada.png';

export const ARMOR_BASE = base;
export const ARMOR_REFERENCE = reference;
// All equipment retains the master's 1024 × 1536 canvas and pixel positions.
export const ARMOR_ART: Record<string, { layer: string; thumbnail: string }> = {
  capacete: { layer: helmet, thumbnail: helmetThumb },
  couraca: { layer: chest, thumbnail: chestThumb },
  cinto: { layer: belt, thumbnail: beltThumb },
  calcados: { layer: sandals, thumbnail: sandalsThumb },
  escudo: { layer: shield, thumbnail: shieldThumb },
  espada: { layer: sword, thumbnail: swordThumb },
};