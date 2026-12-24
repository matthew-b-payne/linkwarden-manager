import { ApiReturnType } from '@/scripts/service-worker/bookmark-manager-service';
import { Link, NewLink } from '@/scripts/utils/interfaces';
import { setLinkDragData } from '@/scripts/utils/linkDrag';
import { faviconUrl, getBrowser, linkToNewLink, openLinkUrl } from '@/scripts/utils/utils';
import { Edit3, Globe, Trash2 } from 'lucide-react';
import React, { DragEventHandler, KeyboardEventHandler, MouseEventHandler, useRef, useState } from 'react';
import { Highlight } from './Highlight';

interface Props {
  link: Link;
  refreshData: () => void;
  showEditLinkModal: (link: NewLink) => void;
  canShowOverlayButtons: boolean;
  openLinksInNewTab: boolean;
  showCollectionName?: boolean;
  // only the folder tree offers drop targets, so only it turns links into drag sources
  draggable?: boolean;
  // search text to mark wherever it appears in the row
  highlight?: string;
}

const MouseButtons = {
  LEFT: 0,
  MIDDLE: 1,
  RIGHT: 2
};

export const LinkItem = ({
  link,
  refreshData,
  showEditLinkModal,
  canShowOverlayButtons,
  openLinksInNewTab,
  showCollectionName = false,
  draggable = false,
  highlight,
}: Props) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  // Chrome/Firefox swallow the mouseup that ends a drag, but a cancelled drag (Esc, drop on a
  // non-target) can still land one on this element — which would open the link the user was
  // only trying to move. Both guards below make that impossible.
  const isDraggingRef = useRef(false);
  const dragEndedAt = useRef(0);

  const handleDelete = () => {
    setShowConfirmDelete(true);
  };

  const confirmDelete = () => {
    getBrowser().runtime.sendMessage({action: 'deleteLink', id: link.id}).then((response: ApiReturnType<any>) => {
      if (response.success) {
        refreshData();
      } else {
        alert('Error deleting link. Please try again.');
      }
    });
    setShowConfirmDelete(false);
  };

  const cancelDelete = () => {
    setShowConfirmDelete(false);
  };

  const tagsTexts = link.tags.map((tag) => tag.name).join(', ');

  const openLink = (newTab: boolean) => openLinkUrl(link.url, newTab || openLinksInNewTab);

  const onMouseUp: MouseEventHandler<HTMLDivElement> = (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!event.target || event.detail > 1 || isDraggingRef.current || Date.now() - dragEndedAt.current < 200) {
      return;
    }
    event.preventDefault();

    switch(event.button) {
      case MouseButtons.LEFT:
        openLink(event.ctrlKey || event.metaKey);
        break;
      case MouseButtons.MIDDLE:
        openLink(true);
        break;
    }
  }

  // Keyboard equivalent of the click: Enter opens, Ctrl/Cmd+Enter opens in a new tab.
  const onKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      openLink(event.ctrlKey || event.metaKey);
    }
  };

  const [faviconFailed, setFaviconFailed] = useState(false);
  const iconSrc = faviconFailed ? null : faviconUrl(link.url);

  const onDragStart: DragEventHandler<HTMLDivElement> = (event) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    setLinkDragData(event.dataTransfer, link);
  };

  const onDragEnd = () => {
    isDraggingRef.current = false;
    dragEndedAt.current = Date.now();
    setIsDragging(false);
  };

  return (
    <div
      className={`flex flex-col p-2 rounded-md mb-2 relative group bg-surface ${isDragging ? 'opacity-40' : ''}`}
      draggable={draggable}
      onDragStart={draggable ? onDragStart : undefined}
      onDragEnd={draggable ? onDragEnd : undefined}
      title={draggable ? 'Drag onto a folder to move this link' : undefined}
      data-nav-row
    >
      {/* While the row is hovered or focused, the edit/delete buttons sit over its right edge;
          the padding makes the text truncate short of them instead of running underneath. */}
      <div
        className={`cursor-pointer rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${canShowOverlayButtons ? 'group-hover:pr-16 group-focus-within:pr-16' : ''}`}
        role="link"
        tabIndex={0}
        aria-label={`${link.name} (${link.url})`}
        data-nav-item
        data-url={link.url}
        onMouseUp={onMouseUp}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center text-sm">
          {iconSrc ? (
            <img src={iconSrc} width={16} height={16} loading='lazy' alt='' className='mr-1 shrink-0' onError={() => setFaviconFailed(true)} />
          ) : (
            <Globe size={16} className='mr-1 shrink-0 text-muted' aria-hidden='true' />
          )}
          <div className='truncate'>
            <Highlight text={link.name} match={highlight} />
          </div>
        </div>
        <div className="flex justify-between mt-1 text-xs text-muted">
          <span title={link.url} className="truncate max-w-[60%]"><Highlight text={link.url} match={highlight} /></span>
          {link.tags && link.tags.length > 0 && (
            <span title={tagsTexts} className="truncate max-w-[40%] text-right">
              <Highlight text={tagsTexts} match={highlight} />
            </span>
          )}
        </div>
        {link.description ? (
          <div title={link.description} className="mt-1 text-xs text-muted line-clamp-2">
            <Highlight text={link.description} match={highlight} />
          </div>
        ) : null}
        {showCollectionName && (
          <div className="text-xs text-muted">{link.folder.name}</div>
        )}
      </div>
      {showConfirmDelete && (
        <div
          className="absolute inset-0 bg-surface/90 flex items-center justify-center"
        >
          <div className="text-center text-sm">
            <p className="mb-1">Are you sure you want to delete this link?</p>
            <button
              onClick={confirmDelete}
              className="px-3 py-1 bg-danger text-primary-content rounded-md mr-2 hover:bg-danger-hover"
            >
              Delete
            </button>
            <button
              onClick={cancelDelete}
              className="px-3 py-1 rounded-md bg-base-300 text-base-content hover:bg-surface-hover"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {!showConfirmDelete && canShowOverlayButtons &&(
        <div className='absolute top-0 right-2 z-1 h-full flex'>
          <div className='m-auto space-x-2'>
            <button
            onClick={() => showEditLinkModal(linkToNewLink(link))}
            className="text-muted bg-surface hover:text-primary rounded-sm opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity duration-200"
            title="Edit link"
            aria-label={`Edit link ${link.name}`}
          >
            <Edit3 size={24} />
          </button>
            <button
              onClick={handleDelete}
              className="text-muted bg-surface hover:text-danger rounded-sm opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity duration-200"
              title="Delete link"
              aria-label={`Delete link ${link.name}`}
            >
              <Trash2 size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
