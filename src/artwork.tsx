import type { CSSProperties } from 'react';
import { useLanguage } from './language';
import { productName } from './product-copy';
import type { LiquidTone, Product, ProductId } from './products';
import { cardEffects, cardOverrides, cardPack, getPackageScale } from './scene-config';
import type { HeroLiquidPlacement, LiquidImage, LiquidPlacement, Placement } from './scene-config';

const productImages = import.meta.glob<string>('../assets/images/products/official/*.webp', {
  eager: true, import: 'default', query: '?url',
});
const liquidImages = import.meta.glob<string>([
  '../assets/images/liquid/*.webp',
  '!../assets/images/liquid/ice.webp',
], { eager: true, import: 'default', query: '?url' });

type ArtworkProduct = Product & { id: ProductId };
type CustomProperties = CSSProperties & Record<`--${string}`, string | number>;

export const productUrl = (id: ProductId) => '#product/' + id;

function placementStyle(placement: Placement, index: number, liquid?: LiquidPlacement, hue = 0): CustomProperties {
  return {
    '--x': placement.x + '%',
    '--y': placement.y + '%',
    '--size': placement.size + '%',
    '--angle': placement.angle + 'deg',
    '--depth': placement.depth ?? .33,
    '--layer': placement.z,
    '--lift': (placement.lift ?? 0) + 'px',
    '--step': index,
    '--center-offset': (50 - placement.x) + 'cqw',
    '--hue': (liquid?.hue ?? hue) + 'deg',
    '--flip': liquid?.flip ? -1 : 1,
    '--alpha': liquid?.alpha ?? 1,
  };
}

export const packageImageUrl = (id: ProductId) => productImages[`../assets/images/products/official/${id}.webp`];

export function Pack({ product, placement, index = 0, hero = false, heroScale = 1, lazy = false }: {
  product: ArtworkProduct;
  placement: Placement;
  index?: number;
  hero?: boolean;
  heroScale?: number;
  lazy?: boolean;
}) {
  const { language } = useLanguage();
  const name = productName(product, language);
  const image = (
    <img className="pack-image" data-product-image={product.id} src={packageImageUrl(product.id)}
      alt={hero || lazy ? '' : name} draggable={false} loading={lazy ? 'lazy' : 'eager'} decoding="async" />
  );
  const style = { ...placementStyle(placement, index), '--pack-scale': getPackageScale(product) };
  return hero
    ? (
      <a className="pack sprite hero-pack" data-product-slot="hero" style={{ ...style, '--hero-perspective-scale': heroScale } as CustomProperties}
        href={productUrl(product.id)} aria-label={name}>
        <span className="hero-pack-art">{image}</span>
      </a>
    )
    : <span className="pack sprite" style={style}>{image}</span>;
}

export function liquidUrl(image: LiquidImage) {
  return liquidImages[`../assets/images/liquid/${image}.webp`];
}

export function Splash({ placement, index, hue, tone, foreground = false, lazy = false }: {
  placement: LiquidPlacement | HeroLiquidPlacement; index: number; hue?: number; tone?: LiquidTone; foreground?: boolean; lazy?: boolean;
}) {
  const style = placementStyle(placement, index, placement, hue);
  if (foreground) {
    style['--lift'] = `calc(${style['--lift']} + var(--card-foreground-lift, 0px))`;
  }
  if ('origin' in placement) {
    style['--burst-x'] = (placement.origin.x - placement.x) + 'cqw';
    style['--burst-y'] = (placement.y - placement.origin.y) + 'cqh';
  }

  return (
    <span className="splash sprite" data-liquid-tone={placement.tone ?? tone} style={style} aria-hidden="true">
      <img src={liquidUrl(placement.image)} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async" draggable={false} />
    </span>
  );
}

export function cardArtworkUrls(id: ProductId) {
  const overrides = cardOverrides[id];
  return [packageImageUrl(id), ...cardEffects.map((effect, index) => liquidUrl(overrides?.effects?.[index]?.image ?? effect.image))];
}

export function CardArt({ product, lazy }: { product: ArtworkProduct; lazy?: boolean }) {
  const overrides = cardOverrides[product.id];
  const pack = { ...cardPack, ...overrides?.pack };
  return (
    <span className="card-art">
      <Pack product={product} placement={pack} lazy={lazy} />
      {cardEffects.map((effect, index) => {
        const placement = { ...effect, ...overrides?.effects?.[index] };
        return <Splash key={effect.image} placement={placement} foreground={placement.z > pack.z}
          index={index} hue={product.hue} tone={product.liquidTone} lazy={lazy} />;
      })}
    </span>
  );
}

