import React from 'react';
import { LinkItem } from './LinkItem';
import { Link, NewLink } from '@/scripts/utils/interfaces';
import { hasCriteria, parseSearchQuery } from '../searchQuery';

interface Props {
  links: Link[];
  // Set for a typed search, which shows a result count; the tag view reuses this list without one
  // (its header already shows the tag's link count).
  query?: string;
  loadLinksForFolder: (id: number) => void;
  sortLinks: string;
  showEditLinkModal: (link: NewLink) => void;
  canShowOverlayButtons: boolean;
  openLinksInNewTab: boolean;
}

export const SearchResults = ({
  links,
  query,
  loadLinksForFolder,
  sortLinks,
  showEditLinkModal,
  canShowOverlayButtons,
  openLinksInNewTab,
}: Props) => {
  // set the sorting function depending on the parameter
  // do not pull the condition into the function to make sure the performance is not impacted when sorting a huge number of links
  const sortFunction = sortLinks == 'name_ascending'
    ? (a: Link, b: Link) => a.name.localeCompare(b.name)
    : sortLinks == 'name_descending'
      ? (a: Link, b: Link) => b.name.localeCompare(a.name)
      : sortLinks == 'date_ascending'
        ? (a: Link, b: Link) => new Date(a.createdAt).valueOf() - new Date(b.createdAt).valueOf()
        : (a: Link, b: Link) => new Date(b.createdAt).valueOf() - new Date(a.createdAt).valueOf();
  const sortedLinks = [...links].sort(sortFunction);
  const count = sortedLinks.length;
  const parsedQuery = parseSearchQuery(query ?? '');

  return (
    <div>
      {/* polite live region, so screen readers hear the count change as the query is typed */}
      {query !== undefined && (
        <div className="mb-2 px-1 text-xs text-muted" aria-live="polite">
          {!hasCriteria(parsedQuery)
            ? 'Type a name after the colon, e.g. tag:recipes, in:"Reading List" or site:github.com'
            : count === 0
            ? `No links match ${query}`
            : `${count} ${count === 1 ? 'result' : 'results'} · Enter opens the first, ↓ to browse`}
        </div>
      )}
      {sortedLinks.map((link) => (
        <LinkItem
          key={link.id}
          link={link}
          showCollectionName={true}
          refreshData={() => loadLinksForFolder(link.folder.id)}
          showEditLinkModal={showEditLinkModal}
          canShowOverlayButtons={canShowOverlayButtons}
          openLinksInNewTab={openLinksInNewTab}
          highlight={parsedQuery.text}
        />
      ))}
    </div>
  );
};
