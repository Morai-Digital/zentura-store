export const money = (n) => 'LKR ' + Number(n || 0).toLocaleString('en-US');

/** Price for a product in a given colour (a colour may override the product price). */
export function priceOf(product, colorName) {
  const color = product.colors.find((c) => c.name === colorName) || product.colors[0];
  const own = color && color.price != null;
  const original = own ? color.price : product.price;
  const sale = own ? color.salePrice : product.salePrice;
  const discounted = sale != null && sale < original;
  return {
    original,
    now: discounted ? sale : original,
    percent: discounted ? Math.max(1, Math.round((1 - sale / original) * 100)) : 0,
  };
}

export const coverOf = (product) => product.colors[0]?.images[0] || '/img/mark-black.png';
