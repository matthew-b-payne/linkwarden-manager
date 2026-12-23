import { Folder, Link, NewLink } from "./interfaces";

export interface TabInfo {
  url: string;
  title: string;
}

export async function getCurrentTabInfo(): Promise<{ title: string | undefined; url: string | undefined }> {
  const tabs = await getBrowser().tabs.query({ active: true, currentWindow: true });
  const { url, title } = tabs[0];
  return { url, title };
}

export async function getCurrentWindowTabs(): Promise<TabInfo[]> {
  const tabs = await getBrowser().tabs.query({ currentWindow: true });
  return tabs
    .filter((tab: { url?: string }) => tab.url && /^https?:\/\//.test(tab.url))  // skip chrome://, about:, and extension pages that can't be saved as links
    .map((tab: { url: string; title?: string }) => ({ url: tab.url, title: tab.title ?? '' }));
}

// Loose equality for "is this the same bookmark" checks: drops the fragment (never affects
// what Linkwarden saved) and a single trailing slash, but keeps the query string, since two
// URLs differing only by query params are usually genuinely different pages.
export function normalizeUrlForComparison(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = '';
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

// The cached link saved under this URL, if any, matched the same way as the toolbar's
// "already saved" badge so the popup and the badge never disagree.
export function findSavedLink(links: Link[], url: string | undefined): Link | undefined {
  if (!url || !/^https?:\/\//.test(url)) {
    return undefined;
  }
  const target = normalizeUrlForComparison(url);
  return links.find((link) => normalizeUrlForComparison(link.url) === target);
}

// Opens a saved link the way a click on its row does: in a new tab when asked to, otherwise in
// place of the current tab.
export function openLinkUrl(url: string, newTab: boolean) {
  if (newTab) {
    getBrowser().tabs.create({ url });
  } else {
    getBrowser().tabs.update({ url });
  }
}

// The edit dialog's shape for a cached link.
export function linkToNewLink(link: Link): NewLink {
  return {
    id: link.id,
    url: link.url,
    title: link.name,
    description: link.description || '',
    collectionId: link.folder.id,
    tags: link.tags.map((tag) => tag.name),
  };
}

export function getBrowser() {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  //@ts-ignore
  return typeof browser !== 'undefined' ? browser : chrome;
}

// chrome.action (MV3) vs browser.browserAction (Firefox MV2) — feature-detect instead
// of branching on TARGET_BROWSER so this keeps working if either manifest changes.
export function getActionApi() {
  const browserApi = getBrowser();
  return browserApi.action ?? browserApi.browserAction;
}

export function getChromeStorage() {
  return typeof chrome !== 'undefined' && !!chrome.storage;
}

export async function getStorageItem(key: string) {
  if (getChromeStorage()) {
    const result = await getBrowser().storage.local.get([key]);
    return result[key];
  } else {
    return getBrowser().storage.local.get(key);
  }
}

export async function getStorageItems(key: string[]) {
  if (getChromeStorage()) {
    const result = await getBrowser().storage.local.get(key);
    return result;
  } else {
    return getBrowser().storage.local.get(key);
  }
}

export async function setStorageItem(key: string, value: any) {
  if (getChromeStorage()) {
    return await chrome.storage.local.set({ [key]: value });
  } else {
    await getBrowser().storage.local.set({ [key]: value });
    return Promise.resolve();
  }
}

export function openOptions() {
  getBrowser().runtime.openOptionsPage();
}

// Where a link goes when nobody picked a folder: the one chosen in Options, else Linkwarden's own
// "Unorganized". An unset id, or that of a deleted folder, falls through.
export function resolveDefaultFolder(folders: Folder[], defaultFolderId: number | undefined): Folder | undefined {
  return folders.find((folder) => folder.id === defaultFolderId)
    ?? folders.find((folder) => folder.name === 'Unorganized')
    ?? folders[0];
}

export function getParentFolder(allFolders: Folder[], targetFolder: Folder) {
  return allFolders.filter((parent) => parent.id === targetFolder.parentId)[0];
}

export function getFullPathName(allFolders: Folder[], targetFolder: Folder) {
	// the parent can be missing from the list, e.g. for a subcollection shared without its parent
	const parent = targetFolder.parentId ? getParentFolder(allFolders, targetFolder) : undefined;
	return parent ? `${getFullPathName(allFolders, parent)}/${targetFolder.name}` : targetFolder.name;
}

// Site icon for a saved link, served by Chrome's own favicon cache (the MV3 `favicon` permission):
// nothing leaves the browser, unlike a third-party icon service, which would learn the hostname of
// every link the popup renders. Firefox has no equivalent, so it gets null and callers draw a
// generic icon. Sites never visited in this browser come back as Chrome's default globe.
export function faviconUrl(pageUrl: string): string | null {
  try {
    const browserApi = getBrowser();
    if (!browserApi.runtime.getManifest().permissions?.includes('favicon')) {
      return null;
    }
    const url = new URL(browserApi.runtime.getURL('/_favicon/'));
    url.searchParams.set('pageUrl', pageUrl);
    url.searchParams.set('size', '32');
    return url.toString();
  } catch {
    return null;
  }
}

export const defaultFolderColor = '#0ea5e9';

// Open-all skips the confirm step at or below this many links; larger batches still ask.
export const OPEN_ALL_CONFIRM_THRESHOLD = 10;


export function normalizeColor(color: string) {
  if (!color || !/^#([A-Fa-f0-9]{3}$|[A-Fa-f0-9]{6}$|[A-Fa-f0-9]{8}$)/.test(color)) {
    return defaultFolderColor;
  }

  if (color.length == 9) {
    return color.substring(0, color.length-2);
  }
  if (color.length == 4) {
    return '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
  }

  return color;
}
