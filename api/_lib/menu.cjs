const addOns = {
  "extra-soya": { name: "Soya 2 oz", price: 10 },
  "extra-chipotle": { name: "Aderezo Chipotle 2 oz", price: 15 },
  "extra-ranch": { name: "Aderezo Ranch 2 oz", price: 15 },
  "extra-aguacate": { name: "Aguacate", price: 20 },
  "extra-arroz": { name: "Arroz", price: 30 },
  "extra-pollo": { name: "Pollo", price: 39 },
  "extra-res": { name: "Res", price: 49 },
  "extra-atun": { name: "Atún", price: 49 }
};

const products = {
  teriyaki: { name: "Teriyaki", groups: { "Proteína": { Pollo: 139, Res: 164 } }, allowAddOns: true },
  pechuga: { name: "Pechuga Grill", price: 139, groups: {}, allowAddOns: true },
  "pasta-teriyaki": { name: "Pasta Teriyaki", groups: { "Proteína": { Pollo: 139, Res: 164 } }, allowAddOns: true },
  "pasta-chipotle": { name: "Pasta Chipotle", groups: { "Proteína": { Pollo: 139, Res: 164 } }, allowAddOns: true },
  "pasta-verde": { name: "Pasta Verde", groups: { "Proteína": { Pollo: 139, Res: 164 } }, allowAddOns: true },
  papas: { name: "Pollo con papas", price: 139, groups: { "Salsa": { Brava: null, Verde: null, Chipotle: null } }, allowAddOns: true },
  ensalada: { name: "Ensalada", groups: { "Proteína": { Pollo: 139, Res: 164, "Atún sellado": 164 }, "Aderezo": { Ranch: null, Jamaica: null } }, allowAddOns: true },
  ceviche: { name: "Ceviche de atún", price: 164, groups: {}, allowAddOns: true },
  tiradito: { name: "Tiradito de atún", price: 164, groups: {}, allowAddOns: true },
  "bowl-pollo": { name: "Bowl de Pollo", price: 139, groups: {}, allowAddOns: true },
  "teri-bowl": { name: "Teri Bowl", price: 139, groups: {}, allowAddOns: true },
  "spicy-bowl": { name: "Spicy Bowl", price: 139, groups: {}, allowAddOns: true },
  "chipotle-bowl": { name: "Chipotle Bowl", price: 139, groups: {}, allowAddOns: true },
  "green-bowl": { name: "Green Bowl", price: 139, groups: {}, allowAddOns: true },
  "bowl-res": { name: "Bowl de Res", price: 164, groups: {}, allowAddOns: true },
  "bowl-atun": { name: "Bowl de Atún", price: 164, groups: {}, allowAddOns: true },
  "bowl-atun-sellado": { name: "Bowl de Atún Sellado", price: 164, groups: {}, allowAddOns: true },
  "extra-soya": { name: "Soya 2 oz", price: 10, groups: {} },
  "extra-chipotle": { name: "Aderezo Chipotle 2 oz", price: 15, groups: {} },
  "extra-ranch": { name: "Aderezo Ranch 2 oz", price: 15, groups: {} },
  "extra-aguacate": { name: "Aguacate", price: 20, groups: {} },
  "extra-arroz": { name: "Arroz", price: 30, groups: {} },
  "extra-pollo": { name: "Pollo extra", price: 39, groups: {} },
  "extra-res": { name: "Res extra", price: 49, groups: {} },
  "extra-atun": { name: "Atún extra", price: 49, groups: {} },
  "bebida-500": { name: "Bebida 500 ml", price: 35, groups: { "Bebida": { "Limonada sin azúcar": null, "Té sin azúcar": null, "Jamaica sin azúcar (Stevia)": null } } },
  "coca-355": { name: "Coca Cola Zero / Light 355 ml", price: 35, groups: { "Variante": { Zero: null, Light: null } } },
  "coca-zero-355": { name: "Coca Cola Zero 355 ml", price: 35, groups: {} },
  "coca-600": { name: "Coca Cola Zero / Light 600 ml", price: 35, groups: { "Variante": { Zero: null, Light: null } } },
  "aderezo-teriyaki": { name: "Aderezo Teriyaki", price: 99, groups: {} },
  "aderezo-ranch": { name: "Aderezo Ranch", price: 99, groups: {} },
  "aderezo-chipotle-botella": { name: "Aderezo Chipotle", price: 99, groups: {} }
};

function priceOrderItem(input) {
  if (!input || typeof input !== "object") return null;
  const id = String(input.id || "");
  const product = products[id];
  const quantity = Number(input.quantity);
  if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) return null;
  const notes = typeof input.notes === "string" ? input.notes.trim().slice(0, 240) : "";
  const supplied = Array.isArray(input.options) ? input.options : [];
  if (supplied.length !== Object.keys(product.groups).length) return null;
  let price = product.price ?? null;
  const options = [];
  const seen = new Set();
  for (const raw of supplied) {
    if (typeof raw !== "string" || raw.length > 120) return null;
    const separator = raw.indexOf(": ");
    if (separator < 1) return null;
    const group = raw.slice(0, separator);
    const value = raw.slice(separator + 2);
    if (seen.has(group) || !Object.prototype.hasOwnProperty.call(product.groups, group)) return null;
    const choices = product.groups[group];
    if (!Object.prototype.hasOwnProperty.call(choices, value)) return null;
    seen.add(group);
    if (Number.isFinite(choices[value])) price = choices[value];
    options.push(`${group}: ${value}`);
  }
  if (!Number.isSafeInteger(price) || price < 0) return null;
  const suppliedAddOns = Array.isArray(input.addOns) ? input.addOns : [];
  if (suppliedAddOns.length && !product.allowAddOns) return null;
  if (suppliedAddOns.length > Object.keys(addOns).length) return null;
  const selectedAddOns = [];
  const addOnIds = new Set();
  for (const candidate of suppliedAddOns) {
    const addon = addOns[String(candidate?.id || "")];
    const addonQuantity = Number(candidate?.quantity);
    if (!addon || !Number.isInteger(addonQuantity) || addonQuantity < 1 || addonQuantity > 10 || addOnIds.has(candidate.id)) return null;
    addOnIds.add(candidate.id);
    selectedAddOns.push({ id: candidate.id, name: addon.name, quantity: addonQuantity, unitPrice: addon.price, lineTotal: addon.price * addonQuantity });
    price += addon.price * addonQuantity;
  }
  if (!Number.isSafeInteger(price)) return null;
  return { id, name: product.name, options, addOns: selectedAddOns, notes, quantity, unitPrice: price, lineTotal: price * quantity };
}

module.exports = { priceOrderItem };
