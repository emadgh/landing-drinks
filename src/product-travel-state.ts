const attribute = 'data-product-travel-active';

export const productTravelChange = 'bismark:product-travel-change';

export function isProductTravelActive() {
  return document.documentElement.hasAttribute(attribute);
}

export function setProductTravelActive(active: boolean) {
  if (isProductTravelActive() === active) return;
  document.documentElement.toggleAttribute(attribute, active);
  document.dispatchEvent(new Event(productTravelChange));
}
