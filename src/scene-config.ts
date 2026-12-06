import { products } from './products';
import type { LiquidTone, ProductId } from './products';

export interface Placement {
  x: number;
  y: number;
  size: number;
  angle: number;
  z: number;
  depth?: number;
  lift?: number;
}

export type LiquidImage =
  | 'crown' | 'jet' | 'sweep' | 'hero-crown' | 'hero-ribbon'
  | 'arc' | 'plume' | 'droplets' | 'crest';

export interface LiquidPlacement extends Placement {
  image: LiquidImage;
  hue?: number;
  tone?: LiquidTone;
  alpha?: number;
  flip?: boolean;
}

export interface HeroLiquidPlacement extends LiquidPlacement {
  origin: { x: number; y: number };
}

interface CardOverride {
  pack?: Partial<Placement>;
  effects?: Partial<Record<number, Partial<LiquidPlacement>>>;
}

// Visual estimates for packages whose volume is unavailable.
const packageScale: Partial<Record<ProductId, number>> = {
  lemon: .74,
  'water-small': .66,
  energy: .55,
};

export function getPackageScale(product: { id: ProductId; volumeMl?: number }) {
  // Volume grows with the cube of linear dimensions for similarly shaped packages.
  return product.volumeMl === undefined ? packageScale[product.id] ?? 1 : Math.cbrt(product.volumeMl / 1000);
}

export const maxPackageScale = Math.max(1, ...products.map(getPackageScale));
export const heroPackSize = 97 / maxPackageScale;

// Coordinates are measured from the left and bottom of the artboard.
export const heroProducts: (Omit<Placement, 'size'> & { id: ProductId; perspectiveScale: number })[] = [
  { id: 'lemon', x: 22, y: 5, angle: -9, z: 3, perspectiveScale: .9 },
  { id: 'water', x: 31, y: 5, angle: -8, z: 4, perspectiveScale: .84 },
  { id: 'cola', x: 40, y: 5, angle: -5, z: 5, perspectiveScale: .82 },
  { id: 'orange-mango', x: 50, y: 5, angle: 0, z: 8, perspectiveScale: 1.27 },
  { id: 'red-fruits', x: 60, y: 5, angle: 5, z: 7, perspectiveScale: .92 },
  { id: 'blueberry', x: 70, y: 5, angle: 8, z: 6, perspectiveScale: .84 },
  { id: 'energy', x: 78, y: 5, angle: 10, z: 3, perspectiveScale: .95 },
];

function mirroredSplash(placement: HeroLiquidPlacement): [HeroLiquidPlacement, HeroLiquidPlacement] {
  return [placement, {
    ...placement,
    x: 100 - placement.x,
    angle: -placement.angle,
    flip: !placement.flip,
    origin: { x: 100 - placement.origin.x, y: placement.origin.y },
  }];
}

export const heroEffects: HeroLiquidPlacement[] = [
  { image: 'hero-crown', x: 50, y: 1, size: 82, angle: 0, depth: -.7, z: 1, tone: 'water', alpha: .56, origin: { x: 50, y: 25 } },
  ...mirroredSplash({ image: 'hero-ribbon', x: 13, y: 13, size: 53, angle: 24, depth: -.53, z: 2, hue: -77, alpha: .86, origin: { x: 32, y: 29 } }),
  ...mirroredSplash({ image: 'crest', x: 7, y: 9, size: 25, angle: 11, depth: -.32, z: 1, hue: 18, flip: true, alpha: .82, origin: { x: 25, y: 18 } }),
  ...mirroredSplash({ image: 'plume', x: 12, y: 22, size: 16, angle: -27, depth: -.34, z: 2, hue: 24, alpha: .81, origin: { x: 24, y: 31 } }),
  ...mirroredSplash({ image: 'droplets', x: 3, y: 44, size: 12, angle: -21, depth: -.41, z: 2, hue: -56, alpha: .65, origin: { x: 18, y: 47 } }),
  { image: 'crest', x: 40, y: 9, size: 24, angle: -18, depth: -.44, z: 2, tone: 'cola', alpha: .66, origin: { x: 42, y: 21 } },
  ...mirroredSplash({ image: 'crest', x: 25, y: -3, size: 15, angle: -8, depth: .65, z: 10, hue: 16, flip: true, alpha: .72, origin: { x: 35, y: 15 } }),
  { image: 'hero-ribbon', x: 50, y: -5, size: 45, angle: 0, depth: .95, z: 11, tone: 'water', alpha: .76, origin: { x: 50, y: 17 } },
];

export const cardPack: Placement = {
  x: 50, y: 4, size: 104, angle: 8, depth: 1.15, lift: 39, z: 3,
};

export const cardEffects: LiquidPlacement[] = [
  { image: 'crown', x: 50, y: 2, size: 101, angle: 0, depth: -.42, lift: 4, z: 1 },
  { image: 'jet', x: 67, y: 10, size: 46, angle: 12, depth: .42, lift: 17, z: 2, flip: true },
  { image: 'sweep', x: 52, y: 1, size: 88, angle: 0, depth: 1.35, lift: 54, z: 4, alpha: .7 },
];

export const cardOverrides: Partial<Record<ProductId, CardOverride>> = {};
