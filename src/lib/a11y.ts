/** Nombre accesible aproximado de un elemento (texto, aria-label, aria-labelledby, title). */
export function accessibleName(el: Element): string {
  const label = el.getAttribute('aria-label')?.trim();
  if (label) return label;
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => el.ownerDocument.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim();
    if (text) return text;
  }
  const text = el.textContent?.trim();
  if (text) return text;
  return el.getAttribute('title')?.trim() ?? '';
}

/** Botones y enlaces del documento sin nombre accesible. */
export function findUnnamedControls(root: ParentNode): Element[] {
  return Array.from(root.querySelectorAll('button, a[href], [role="button"]')).filter(
    (el) => accessibleName(el) === '',
  );
}

/** Imágenes sin atributo alt. */
export function findImagesWithoutAlt(root: ParentNode): Element[] {
  return Array.from(root.querySelectorAll('img')).filter((img) => !img.hasAttribute('alt'));
}

/** Campos de formulario sin etiqueta (label, aria-label o aria-labelledby). */
export function findUnlabeledFields(root: ParentNode): Element[] {
  return Array.from(
    root.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea'),
  ).filter((el) => {
    if (el.getAttribute('aria-label')?.trim() || el.getAttribute('aria-labelledby')) return false;
    if (el.id && el.ownerDocument.querySelector(`label[for="${el.id}"]`)) return false;
    return !el.closest('label');
  });
}

/** Saltos de nivel de encabezado (por ejemplo h2 seguido de h4). */
export function findHeadingSkips(root: ParentNode): Element[] {
  const skips: Element[] = [];
  let last = 0;
  root.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
    const level = Number(h.tagName[1]);
    if (last && level > last + 1) skips.push(h);
    last = level;
  });
  return skips;
}
