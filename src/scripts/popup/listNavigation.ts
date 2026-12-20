// Arrow-key navigation through the popup's list (folder rows, link rows, tag cards), shared by the
// folder tree, tag view and search results so all three move the same way.
//
// Markup contract:
// - `data-nav-item` goes on the element that takes focus (a folder row, a link's clickable body,
//   a tag card). Link items also carry `data-url`, so Enter in the search box can open the first
//   result without knowing how the list sorted it.
// - `data-nav-row` goes on the element that wraps an item together with its action buttons, so
//   arrows still work while one of those buttons (edit, delete, ...) has focus. It can be the
//   item itself.

const ITEM_SELECTOR = '[data-nav-item]';

// Only items actually on screen: a collapsed folder's children are unmounted, but this keeps
// anything hidden by CSS out of the sequence too.
export function navItems(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
    (element) => element.offsetParent !== null,
  );
}

function currentItem(active: Element | null): HTMLElement | null {
  const row = active?.closest<HTMLElement>('[data-nav-row]');
  if (!row) {
    return null;
  }
  return row.matches(ITEM_SELECTOR) ? row : row.querySelector<HTMLElement>(ITEM_SELECTOR);
}

function focusItem(element: HTMLElement) {
  element.focus();
  element.scrollIntoView({ block: 'nearest' });
}

export function focusFirstItem(container: HTMLElement): boolean {
  const [first] = navItems(container);
  if (!first) {
    return false;
  }
  focusItem(first);
  return true;
}

// Moves focus one item up or down. Returns 'before-first' when ArrowUp is pressed on the first
// item, so the caller can hand focus back to the search box.
export function moveFocus(container: HTMLElement, direction: 1 | -1): 'moved' | 'before-first' | 'none' {
  const items = navItems(container);
  const current = currentItem(document.activeElement);
  const index = current ? items.indexOf(current) : -1;
  if (index === -1) {
    return 'none';
  }
  const next = index + direction;
  if (next < 0) {
    return 'before-first';
  }
  if (next >= items.length) {
    return 'none';
  }
  focusItem(items[next]);
  return 'moved';
}

export function firstResultUrl(container: HTMLElement): string | undefined {
  return navItems(container).find((element) => element.dataset.url)?.dataset.url;
}
