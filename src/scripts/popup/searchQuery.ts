import { Link } from '../utils/interfaces';

// A typed search, split into free text and `tag:` / `in:` / `site:` filters. All values are
// lower-cased. A link has to satisfy the text and every filter.
export interface ParsedQuery {
  text: string;
  tags: string[];
  folders: string[];
  sites: string[];
}

// filter (value optionally quoted, for names with spaces) | quoted text | plain word
const TOKEN = /(tag|in|site):(?:"([^"]*)"?|(\S*))|"([^"]*)"?|(\S+)/gi;

export function parseSearchQuery(raw: string): ParsedQuery {
  const parsed: ParsedQuery = { text: '', tags: [], folders: [], sites: [] };
  const words: string[] = [];
  for (const [, key, quotedValue, plainValue, quotedText, word] of raw.toLowerCase().matchAll(TOKEN)) {
    if (!key) {
      words.push(quotedText ?? word);
      continue;
    }
    const value = (quotedValue ?? plainValue).trim();
    if (!value) {
      continue;  // still being typed
    }
    if (key === 'tag') {
      parsed.tags.push(value);
    } else if (key === 'in') {
      parsed.folders.push(value);
    } else {
      // tolerate a pasted URL: site:https://github.com/foo means site:github.com
      const site = value.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
      if (site) {
        parsed.sites.push(site);
      }
    }
  }
  parsed.text = words.join(' ').trim();
  return parsed;
}

// False for a query that so far says nothing, such as a bare "tag:".
export function hasCriteria(query: ParsedQuery): boolean {
  return !!query.text || query.tags.length > 0 || query.folders.length > 0 || query.sites.length > 0;
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

// Filters match from the start of a name, so `tag:ai` finds "ai" and "ai-tools" but not "email".
// `in:` compares against each level of the folder's path and so includes subfolders; `site:`
// compares against each dot-separated part, so `site:github.com` includes gist.github.com.
export function matchesQuery(link: Link, folderPath: string, query: ParsedQuery): boolean {
  const { text } = query;
  const tagNames = (link.tags || []).map((tag) => tag.name.toLowerCase());
  if (text &&
    !link.name.toLowerCase().includes(text) &&
    !link.url.toLowerCase().includes(text) &&
    !link.description?.toLowerCase().includes(text) &&
    !tagNames.some((name) => name.includes(text))) {
    return false;
  }
  if (!query.tags.every((wanted) => tagNames.some((name) => name.startsWith(wanted)))) {
    return false;
  }
  if (query.folders.length > 0) {
    const path = `/${folderPath.toLowerCase()}`;
    if (!query.folders.every((wanted) => path.includes(`/${wanted}`))) {
      return false;
    }
  }
  if (query.sites.length > 0) {
    const host = `.${hostnameOf(link.url)}`;
    if (!query.sites.every((wanted) => host.includes(`.${wanted}`))) {
      return false;
    }
  }
  return true;
}
