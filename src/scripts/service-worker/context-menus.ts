import { Folder, Link, LinksByFolder } from '../utils/interfaces';
import { findSavedLink, getBrowser, getStorageItem, linkToNewLink, resolveDefaultFolder, setStorageItem } from '../utils/utils';
import { ApiReturnType, BookmarkManagerService } from './bookmark-manager-service';

const WEB_PAGES = ['http://*/*', 'https://*/*'];

const MENU_ITEMS = [
  { id: 'save-page', title: 'Save page to Linkwarden', contexts: ['page'], documentUrlPatterns: WEB_PAGES },
  { id: 'save-link', title: 'Save link to Linkwarden', contexts: ['link'], targetUrlPatterns: WEB_PAGES },
  { id: 'save-selection', title: 'Save selection as a note in Linkwarden', contexts: ['selection'], documentUrlPatterns: WEB_PAGES },
];

// Linkwarden rejects longer descriptions; the popup's Notes field has the same limit.
const MAX_NOTE_LENGTH = 2048;

export interface MenuClickInfo {
  menuItemId: string | number;
  pageUrl?: string;
  linkUrl?: string;
  linkText?: string;  // Firefox only
  selectionText?: string;
}

export interface MenuSave {
  url: string;
  title: string;
  note?: string;
}

// Run on every background start. Chrome keeps menus between worker restarts and Firefox doesn't,
// and creating an id that already exists is an error, so clear before creating.
export async function createContextMenus() {
  const { contextMenus } = getBrowser();
  await Promise.resolve(contextMenus.removeAll());
  MENU_ITEMS.forEach((item) => contextMenus.create(item));
}

export function readMenuClick(info: MenuClickInfo, tab?: { url?: string; title?: string }): MenuSave | null {
  if (info.menuItemId === 'save-link') {
    // Chrome doesn't report the link's text. An empty title makes Linkwarden use the page's own.
    return info.linkUrl ? { url: info.linkUrl, title: info.linkText?.trim() ?? '' } : null;
  }
  const url = tab?.url ?? info.pageUrl;
  if (!url) {
    return null;
  }
  const page = { url, title: tab?.title ?? '' };
  if (info.menuItemId === 'save-page') {
    return page;
  }
  const note = info.selectionText?.trim();
  return info.menuItemId === 'save-selection' && note ? { ...page, note } : null;
}

async function readCachedLinks(): Promise<LinksByFolder> {
  return (await getStorageItem('linksByFolder')) ?? {};
}

// Saves without opening the popup. A URL that is already in the library is never duplicated: the
// save is a no-op, or adds the selected text to the existing link's notes.
export async function saveFromMenu(service: BookmarkManagerService, save: MenuSave): Promise<ApiReturnType<string>> {
  const cached = await readCachedLinks();
  const existing = findSavedLink(Object.values(cached).flat(), save.url);
  if (existing) {
    return save.note
      ? appendNote(service, existing, save.note)
      : { success: true, data: 'Already saved in Linkwarden' };
  }

  // Read from the server rather than the cache: with no dialog to check the folder in, a folder
  // that has since been deleted must not be the target.
  const folders: ApiReturnType<Folder[]> = await service.fetchFolders();
  if (folders.success === false) {
    return folders;
  }
  const folder = resolveDefaultFolder(folders.data, await getStorageItem('defaultFolderId'));
  if (!folder) {
    return { success: false, data: 'There is no folder to save into' };
  }

  const description = save.note?.slice(0, MAX_NOTE_LENGTH) ?? '';
  const title = save.title.slice(0, 2048);
  const result = await service.saveLink({ id: 0, url: save.url, title, description, collectionId: folder.id, tags: [] });
  if (result.success === false) {
    return result;
  }

  const created = result.data as { id?: number; name?: string } | undefined;
  if (typeof created?.id === 'number') {
    await cacheLink({
      id: created.id,
      name: created.name || title || save.url,
      url: save.url,
      description,
      createdAt: new Date().toISOString(),
      tags: [],
      folder,
    });
  }
  return { success: true, data: `Saved to ${folder.name}` };
}

async function appendNote(service: BookmarkManagerService, existing: Link, note: string): Promise<ApiReturnType<string>> {
  // An update sends every field, so start from the server's copy, not a possibly outdated cache.
  const current = await service.fetchLink(existing.id);
  if (current.success === false) {
    return current;
  }
  const link = current.data;
  const description = link.description ? `${link.description}\n\n${note}` : note;
  if (description.length > MAX_NOTE_LENGTH) {
    return { success: false, data: `This page is already saved and its notes have no room for the selection (limit ${MAX_NOTE_LENGTH} characters)` };
  }
  const result = await service.updateLink({ ...linkToNewLink(link), description }, String(link.folder.ownerId));
  if (result.success === false) {
    return result;
  }
  await cacheLink({ ...link, description });
  return { success: true, data: 'Added to the notes of the saved link' };
}

// Keeps the popup and the "already saved" badge current without waiting for the next refresh.
async function cacheLink(link: Link) {
  const updated: LinksByFolder = {};
  for (const [folderId, links] of Object.entries(await readCachedLinks())) {
    updated[folderId] = links.filter((candidate) => candidate.id !== link.id);
  }
  updated[link.folder.id] = [...(updated[link.folder.id] ?? []), link];
  await setStorageItem('linksByFolder', updated);
}
