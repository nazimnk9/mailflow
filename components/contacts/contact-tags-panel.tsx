'use client'

import { CardsGridSkeleton } from '@/components/skeleton-loader'
import { Plus, Search, Tag } from '@/components/solar-icons'

interface ContactTagsPanelProps {
  availableTags: string[]
  filteredTags: string[]
  tagSearch: string
  tagsLoading: boolean
  onTagSearchChange: (value: string) => void
  onOpenCreateContact: () => void
  onSelectTagFilter: (tag: string) => void
}

export function ContactTagsPanel({
  availableTags,
  filteredTags,
  tagSearch,
  tagsLoading,
  onTagSearchChange,
  onOpenCreateContact,
  onSelectTagFilter,
}: ContactTagsPanelProps) {
  return (
    <section className="data-panel">
      <div className="data-panel-top">
        <div>
          <h2>Contact Tags</h2>
          <p>
            {availableTags.length} {availableTags.length === 1 ? 'tag' : 'tags'} synced from your
            contacts. Click any tag to view matching contacts.
          </p>
        </div>
      </div>

      <div className="table-filter-bar">
        <label className="table-search-control">
          <Search size={15} aria-hidden="true" />
          <input
            aria-label="Search tags"
            placeholder="Search tags…"
            value={tagSearch}
            onChange={(e) => onTagSearchChange(e.target.value)}
          />
          {tagSearch && (
            <button type="button" aria-label="Clear search" onClick={() => onTagSearchChange('')}>
              ×
            </button>
          )}
        </label>
      </div>

      {tagsLoading ? (
        <CardsGridSkeleton count={6} columns={3} cardHeight={120} />
      ) : filteredTags.length === 0 ? (
        <div className="p-12 text-center text-[#64748b] dark:text-[#94a3b8]">
          <Tag size={32} className="mx-auto mb-2 text-slate-300" />
          <p className="mt-0 mx-0 mb-3">
            {tagSearch
              ? 'No tags match your search.'
              : 'No tags created yet. Add tags when creating, editing, or importing contacts.'}
          </p>
          <button type="button" className="button button-primary" onClick={onOpenCreateContact}>
            <Plus size={14} /> Add Contact with Tag
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,_minmax(220px,_1fr))] gap-3 p-4">
          {filteredTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTagFilter(tag)}
              className="flex items-center justify-between py-3.5 px-4 bg-[#ffffff] dark:bg-[#111827] border border-solid border-[#e2e8f0] dark:border-[#475569] rounded-[10px] cursor-pointer text-left transition-colors duration-150"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-[8px] bg-[#eff6ff] dark:bg-[rgba(59,130,246,0.15)] text-[#2563eb] inline-flex items-center justify-center shrink-0">
                  <Tag size={15} />
                </span>
                <div className="min-w-0">
                  <strong className="block text-[14px] text-[#0f172a] dark:text-[#f8fafc] overflow-hidden text-ellipsis whitespace-nowrap">
                    {tag}
                  </strong>
                  <small className="text-[12px] text-[#64748b] dark:text-[#94a3b8]">View contacts →</small>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
