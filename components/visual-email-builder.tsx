'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Check,
  Code,
  Columns2,
  Columns3,
  Copy,
  Eye,
  FileText,
  GripVertical,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutTemplate,
  Link as LinkIcon,
  Loader2,
  Minus,
  Monitor,
  MousePointerClick,
  Palette,
  Play,
  Plus,
  Quote,
  RefreshCw,
  Settings,
  Share2,
  ShieldCheck,
  Smartphone,
  Space,
  Sparkles,
  Star,
  Trash2,
  Type,
  Upload,
  Video,
  X,
} from '@/components/solar-icons'
import { uploadMediaImage } from '@/lib/api/media'
import { EMAIL_TEMPLATES, type EmailTemplate } from '@/lib/email-templates'

import {
  BLOCK_CATALOG,
  type EmailBlock,
  type EmailBlockType,
  STARTER_LAYOUTS,
  getBlocksForPreset,
  convertHtmlToEmailBlocks,
  compileBlocksToHtml,
} from '@/components/visual-email-builder/email-builder-core'

export {
  type EmailBlock,
  type EmailBlockType,
  STARTER_LAYOUTS,
  getBlocksForPreset,
  convertHtmlToEmailBlocks,
  compileBlocksToHtml,
}


interface VisualEmailBuilderProps {
  initialDesign?: EmailBlock[] | null
  initialHtml?: string
  onChange: (result: { html: string; design: EmailBlock[] }) => void
  onAction?: (msg: string) => void
}

export function VisualEmailBuilder({
  initialDesign,
  initialHtml,
  onChange,
  onAction = () => {},
}: VisualEmailBuilderProps) {
  // Blocks state
  const [blocks, setBlocks] = useState<EmailBlock[]>(() => {
    if (Array.isArray(initialDesign) && initialDesign.length > 0) {
      return initialDesign
    }
    if (initialHtml && initialHtml.trim()) {
      const match = EMAIL_TEMPLATES.find(
        (t) =>
          t.html.trim() === initialHtml.trim() ||
          (t.id && initialHtml.includes(t.id)) ||
          (t.name && initialHtml.includes(t.name)) ||
          (t.subject && initialHtml.includes(t.subject))
      )
      if (match) {
        return getBlocksForPreset(match)
      }
      const converted = convertHtmlToEmailBlocks(initialHtml)
      if (converted.length > 0) return converted
    }
    // Default: Clean empty canvas with NO pre-designed template
    return []
  })

  // Selected block ID for properties inspector
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)

  // Drag-and-drop state
  const [draggedBlockIndex, setDraggedBlockIndex] = useState<number | null>(null)
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null)
  const [canvasDragOver, setCanvasDragOver] = useState(false)

  // Synchronize when initialDesign changes externally (e.g. preset loaded from library)
  // Track our own emitted references so parent round-trips don't reset selection or close Block Inspector
  const lastExternalDesignRef = useRef(initialDesign)
  const lastEmittedDesignRef = useRef<EmailBlock[] | null>(null)
  const lastEmittedHtmlRef = useRef<string>('')
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    if (
      Array.isArray(initialDesign) &&
      initialDesign.length > 0 &&
      initialDesign !== lastExternalDesignRef.current &&
      initialDesign !== lastEmittedDesignRef.current
    ) {
      lastExternalDesignRef.current = initialDesign
      setBlocks(initialDesign)
      setSelectedBlockId(null)
    }
  }, [initialDesign])

  // Synchronize when initialHtml changes externally if design is empty
  const lastExternalHtmlRef = useRef(initialHtml)
  useEffect(() => {
    if (
      (!initialDesign || initialDesign.length === 0) &&
      initialHtml &&
      initialHtml.trim() &&
      initialHtml !== lastExternalHtmlRef.current &&
      initialHtml !== lastEmittedHtmlRef.current
    ) {
      lastExternalHtmlRef.current = initialHtml
      const match = EMAIL_TEMPLATES.find(
        (t) =>
          t.html.trim() === initialHtml.trim() ||
          (t.id && initialHtml.includes(t.id)) ||
          (t.name && initialHtml.includes(t.name)) ||
          (t.subject && initialHtml.includes(t.subject))
      )
      if (match) {
        setBlocks(getBlocksForPreset(match))
      } else {
        setBlocks(convertHtmlToEmailBlocks(initialHtml))
      }
      setSelectedBlockId(null)
    }
  }, [initialHtml, initialDesign])

  // View mode: Interactive visual blocks canvas OR 1:1 Same-to-Same Real HTML Preview
  const [studioViewMode, setStudioViewMode] = useState<'canvas' | 'preview'>('canvas')

  // Device view mode
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')

  // Block Category Filter in Left Sidebar
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | 'Typography' | 'Media & Actions' | 'Layout' | 'Structure'
  >('All')

  // Variable helper
  const [variableDropdownOpen, setVariableDropdownOpen] = useState(false)

  // Synchronize compiled HTML & blocks to parent without triggering feedback loops
  const lastCompiledRef = useRef('')
  useEffect(() => {
    const html = blocks.length === 0 ? '' : compileBlocksToHtml(blocks)
    if (html !== lastCompiledRef.current || blocks !== lastEmittedDesignRef.current) {
      lastCompiledRef.current = html
      lastEmittedDesignRef.current = blocks
      lastEmittedHtmlRef.current = html
      onChangeRef.current({ html, design: blocks })
    }
  }, [blocks])

  // Selected block reference
  const selectedBlock = useMemo(() => {
    return blocks.find((b) => b.id === selectedBlockId) || null
  }, [blocks, selectedBlockId])

  // Add block from palette
  const handleAddBlock = (type: EmailBlockType) => {
    const catalogItem = BLOCK_CATALOG.find((c) => c.type === type)
    if (!catalogItem) return

    const newBlock: EmailBlock = {
      id: `blk_${Math.random().toString(36).substring(2, 9)}`,
      type,
      data: JSON.parse(JSON.stringify(catalogItem.defaultData)),
    }

    setBlocks((prev) => [...prev, newBlock])
    setSelectedBlockId(newBlock.id)
    onAction(`Added ${catalogItem.label} to canvas.`)
  }

  // Insert block at specific index
  const handleInsertBlockAt = (type: EmailBlockType, index: number) => {
    const catalogItem = BLOCK_CATALOG.find((c) => c.type === type)
    if (!catalogItem) return

    const newBlock: EmailBlock = {
      id: `blk_${Math.random().toString(36).substring(2, 9)}`,
      type,
      data: JSON.parse(JSON.stringify(catalogItem.defaultData)),
    }

    setBlocks((prev) => {
      const copy = [...prev]
      copy.splice(index, 0, newBlock)
      return copy
    })
    setSelectedBlockId(newBlock.id)
    onAction(`Inserted ${catalogItem.label}.`)
  }

  // Move block via drag and drop
  const handleMoveBlock = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return
    setBlocks((prev) => {
      const copy = [...prev]
      const [moved] = copy.splice(fromIndex, 1)
      copy.splice(toIndex, 0, moved)
      return copy
    })
    onAction('Reordered email blocks.')
  }

  // Move block up
  const handleMoveUp = (index: number) => {
    if (index === 0) return
    setBlocks((prev) => {
      const copy = [...prev]
      const temp = copy[index - 1]
      copy[index - 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  // Move block down
  const handleMoveDown = (index: number) => {
    if (index === blocks.length - 1) return
    setBlocks((prev) => {
      const copy = [...prev]
      const temp = copy[index + 1]
      copy[index + 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  // Duplicate block
  const handleDuplicateBlock = (index: number) => {
    const target = blocks[index]
    const clone: EmailBlock = {
      ...target,
      id: `blk_${Math.random().toString(36).substring(2, 9)}`,
      data: JSON.parse(JSON.stringify(target.data)),
    }
    setBlocks((prev) => {
      const copy = [...prev]
      copy.splice(index + 1, 0, clone)
      return copy
    })
    setSelectedBlockId(clone.id)
    onAction('Block duplicated.')
  }

  // Delete block
  const handleDeleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id))
    if (selectedBlockId === id) setSelectedBlockId(null)
    onAction('Block removed.')
  }

  // Update selected block data
  const handleUpdateBlockData = (field: string, value: any) => {
    if (!selectedBlockId) return
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== selectedBlockId) return b
        return {
          ...b,
          data: {
            ...b.data,
            [field]: value,
          },
        }
      })
    )
  }

  // Load starter layout
  const handleLoadStarterLayout = (layoutId: string) => {
    if (layoutId === 'clear_empty') {
      setBlocks([])
      setSelectedBlockId(null)
      onAction('Canvas cleared to empty layout.')
      return
    }
    const layout = STARTER_LAYOUTS.find((l) => l.id === layoutId)
    if (!layout) return
    const newBlocks: EmailBlock[] = layout.blocks.map((b) => ({
      ...b,
      id: `blk_${Math.random().toString(36).substring(2, 9)}`,
      data: JSON.parse(JSON.stringify(b.data)),
    }))
    setBlocks(newBlocks)
    setSelectedBlockId(null)
    onAction(`Loaded “${layout.name}” starter layout.`)
  }

  // Filtered block catalog
  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'All') return BLOCK_CATALOG
    return BLOCK_CATALOG.filter((c) => c.category === categoryFilter)
  }, [categoryFilter])

  return (
    <div className="visual-builder-studio">
      {/* Visual Studio Top Controls */}
      <div className="studio-top-bar">
        <div className="top-bar-left">
          <div className="starter-layouts-select">
            <span className="starter-label">Starter Layouts:</span>
            <select
              onChange={(e) => {
                if (e.target.value) {
                  handleLoadStarterLayout(e.target.value)
                  e.target.value = ''
                }
              }}
              defaultValue=""
            >
              <option value="" disabled>
                Load Starter Template...
              </option>
              {STARTER_LAYOUTS.map((layout) => (
                <option key={layout.id} value={layout.id}>
                  {layout.name} ({layout.tag})
                </option>
              ))}
              <option value="clear_empty">Empty Blank Canvas</option>
            </select>
          </div>
        </div>

        {/* Studio View Mode & Device Switchers */}
        <div className="top-bar-center flex items-center gap-2" >
          <div className="device-switcher-pill">
            <button
              type="button"
              className={`device-toggle-btn ${studioViewMode === 'canvas' ? 'active' : ''}`}
              onClick={() => setStudioViewMode('canvas')}
              title="Interactive Visual Drag & Drop Canvas"
            >
              <LayoutTemplate size={13} /> Visual Canvas
            </button>
            <button
              type="button"
              className={`device-toggle-btn ${studioViewMode === 'preview' ? 'active' : ''}`}
              onClick={() => setStudioViewMode('preview')}
              title="100% Same-to-Same Live Email Preview"
            >
              <Eye size={13} /> Same-to-Same Preview
            </button>
          </div>

          <div className="device-switcher-pill">
            <button
              type="button"
              className={`device-toggle-btn ${device === 'desktop' ? 'active' : ''}`}
              onClick={() => setDevice('desktop')}
              title="Desktop View (600px)"
            >
              <Monitor size={13} /> Desktop
            </button>
            <button
              type="button"
              className={`device-toggle-btn ${device === 'mobile' ? 'active' : ''}`}
              onClick={() => setDevice('mobile')}
              title="Mobile Responsive View (375px)"
            >
              <Smartphone size={13} /> Mobile
            </button>
          </div>
        </div>

        {/* Quick Merge Variables Insertion Helper */}
        <div className="top-bar-right">
          <div className="relative">
            <button
              type="button"
              className="button button-secondary text-xs"
              onClick={() => setVariableDropdownOpen(!variableDropdownOpen)}
            >
              <Sparkles size={13} className="text-sky-600" />
              <span>Insert Variable Tag</span>
            </button>
            {variableDropdownOpen && (
              <div className="variable-quick-dropdown">
                <span className="dropdown-head">Merge Tags:</span>
                {[
                  { tag: '{{first_name}}', label: 'First Name' },
                  { tag: '{{last_name}}', label: 'Last Name' },
                  { tag: '{{email}}', label: 'Email Address' },
                  { tag: '{{company}}', label: 'Company Name' },
                  { tag: '{{unsubscribe_link}}', label: 'Unsubscribe Link' },
                  { tag: '{{current_date}}', label: 'Current Date' },
                ].map((item) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(item.tag)
                      onAction(`Copied tag ${item.tag} to clipboard! Paste it into any text block.`)
                      setVariableDropdownOpen(false)
                    }}
                  >
                    <code>{item.tag}</code>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Studio 3-Column Layout */}
      <div className="studio-main-workspace">
        {/* =========================================================================
            LEFT COLUMN: BLOCKS PALETTE
           ========================================================================= */}
        <aside className="studio-blocks-sidebar">
          <div className="sidebar-section-head">
            <Layers size={16} color="#1374f8" />
            <span>Content Blocks</span>
          </div>

          {/* Category Tabs */}
          <div className="palette-category-pills">
            {(['All', 'Typography', 'Media & Actions', 'Layout', 'Structure'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`palette-cat-btn ${categoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          {/* Blocks Grid */}
          <div className="blocks-palette-grid">
            {filteredCatalog.map((item) => {
              const IconComp = item.icon
              return (
                <button
                  key={item.type}
                  type="button"
                  className="palette-block-btn"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', item.type)
                    e.dataTransfer.effectAllowed = 'copy'
                  }}
                  onClick={() => handleAddBlock(item.type)}
                  title={`${item.description} (Click or drag onto canvas)`}
                >
                  <div className="palette-icon-box">
                    <IconComp size={18} />
                  </div>
                  <div className="palette-info">
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </div>
                  <GripVertical size={13} className="text-slate-300 mr-1" />
                  <Plus size={14} className="palette-add-icon" />
                </button>
              )
            })}
          </div>
        </aside>

        {/* =========================================================================
            MIDDLE COLUMN: INTERACTIVE VISUAL CANVAS
           ========================================================================= */}
        <main className="studio-canvas-area">
          {studioViewMode === 'preview' ? (
            <div className={`canvas-viewport-frame ${device}`}>
              <div
                className={`max-w-full bg-[#ffffff] dark:bg-[#111827] rounded-[12px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] overflow-hidden border border-solid border-[#e2e8f0] dark:border-[#475569] my-0 mx-auto flex flex-col ${(device === 'mobile') ? "w-[375px]" : "w-[620px]"}`} 
              >
                <div
                  className="py-2 px-3.5 bg-[#f8fafc] dark:bg-[#0f172a] border-b border-b-[#e2e8f0] dark:border-b-[#475569] flex items-center justify-between text-[12px] text-[#64748b] dark:text-[#94a3b8] font-semibold"
                >
                  <span className="flex items-center gap-1.5">
                    <Eye size={13} className="text-blue-600" />
                    Pixel-Perfect Live Email Preview
                  </span>
                  <span className="badge badge-primary text-[10px] py-0.5 px-2">1:1 Same as Rich Editor</span>
                </div>
                <iframe
                  title="Same-to-Same Email Preview"
                  srcDoc={
                    blocks.length === 0
                      ? '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;padding:80px 20px;text-align:center;background:#ffffff;border-radius:12px;margin:20px;"><div style="font-size:36px;margin-bottom:12px;">✉️</div><h3 style="font-size:18px;font-weight:700;margin:0 0 8px;color:#0f172a;">Canvas Is Currently Empty</h3><p style="font-size:13.5px;margin:0;color:#64748b;line-height:1.5;">Switch back to <strong>Visual Canvas</strong> mode to drag and drop content blocks or pick a preset layout from the top dropdown.</p></div>'
                      : compileBlocksToHtml(blocks)
                  }
                  className="w-full min-h-[720px] h-[calc(100vh_-_280px)] border-0 block bg-[#f1f5f9] dark:bg-[#0f172a]"
                  sandbox="allow-same-origin"
                />
              </div>
            </div>
          ) : (
            <div className={`canvas-viewport-frame ${device}`}>
              {/* Visual Container */}
              <div
                className={`canvas-email-container ${canvasDragOver ? 'canvas-drag-active' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = 'copy'
                setCanvasDragOver(true)
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setCanvasDragOver(false)
                  setDropTargetIndex(null)
                }
              }}
              onDrop={(e) => {
                e.preventDefault()
                setCanvasDragOver(false)
                setDropTargetIndex(null)
                const blockType = e.dataTransfer.getData('text/plain') as EmailBlockType
                if (blockType && BLOCK_CATALOG.some((c) => c.type === blockType)) {
                  handleAddBlock(blockType)
                }
              }}
            >
              {blocks.length === 0 ? (
                <div
                  className="canvas-empty-prompt"
                  onDragOver={(e) => {
                    e.preventDefault()
                    setCanvasDragOver(true)
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    setCanvasDragOver(false)
                    const blockType = e.dataTransfer.getData('text/plain') as EmailBlockType
                    if (blockType) handleAddBlock(blockType)
                  }}
                >
                  <LayoutTemplate size={40} color="#cbd5e1" />
                  <h4>Your Email Canvas Is Empty</h4>
                  <p>Drag and drop any block from the left panel onto this canvas, or click any block in the palette to start designing your email.</p>
                  <button
                    type="button"
                    className="button button-primary text-xs"
                    onClick={() => handleLoadStarterLayout('saas-launch')}
                  >
                    Load Sample Template
                  </button>
                </div>
              ) : (
                blocks.map((block, index) => {
                  const isSelected = block.id === selectedBlockId
                  const isDropTarget = dropTargetIndex === index
                  return (
                    <div
                      key={block.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedBlockIndex(index)
                        e.dataTransfer.setData('reorderIndex', String(index))
                      }}
                      onDragEnd={() => {
                        setDraggedBlockIndex(null)
                        setDropTargetIndex(null)
                        setCanvasDragOver(false)
                      }}
                      onDragOver={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setDropTargetIndex(index)
                      }}
                      onDragLeave={(e) => {
                        e.stopPropagation()
                        if (dropTargetIndex === index) setDropTargetIndex(null)
                      }}
                      onDrop={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setDropTargetIndex(null)
                        const reorderIdxStr = e.dataTransfer.getData('reorderIndex')
                        if (reorderIdxStr !== '') {
                          const fromIdx = Number(reorderIdxStr)
                          if (!isNaN(fromIdx) && fromIdx !== index) {
                            handleMoveBlock(fromIdx, index)
                          }
                        } else {
                          const blockType = e.dataTransfer.getData('text/plain') as EmailBlockType
                          if (blockType && BLOCK_CATALOG.some((c) => c.type === blockType)) {
                            handleInsertBlockAt(blockType, index + 1)
                          }
                        }
                      }}
                      className={`canvas-block-wrapper ${isSelected ? 'is-selected' : ''} ${
                        isDropTarget ? 'drop-target-active' : ''
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedBlockId(block.id)
                      }}
                    >
                      {/* Block Floating Controls Toolbar */}
                      <div className="block-hover-toolbar" onClick={(e) => e.stopPropagation()}>
                        <span className="block-type-tag">{block.type.replace('_', ' ')}</span>
                        <div className="btn-group">
                          <button
                            type="button"
                            onClick={() => handleMoveUp(index)}
                            disabled={index === 0}
                            title="Move Up"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveDown(index)}
                            disabled={index === blocks.length - 1}
                            title="Move Down"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateBlock(index)}
                            title="Duplicate"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            type="button"
                            className="danger-btn"
                            onClick={() => handleDeleteBlock(block.id)}
                            title="Delete Block"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Render Block Content */}
                      <BlockRenderer block={block} />

                      {/* Visual Drop insertion indicator */}
                      {isDropTarget && <div className="drop-insert-indicator" />}
                    </div>
                  )
                })
              )}
            </div>
          </div>
          )}
        </main>

        {/* =========================================================================
            RIGHT COLUMN: PROPERTIES INSPECTOR PANEL
           ========================================================================= */}
        <aside className="studio-inspector-sidebar">
          <div className="sidebar-section-head">
            <Settings size={16} color="#1374f8" />
            <span>Block Inspector</span>
          </div>

          {studioViewMode === 'preview' ? (
            <div className="inspector-empty-state">
              <Eye size={32} color="#1374f8" />
              <h4>Same-to-Same Preview Mode</h4>
              <p>You are viewing the compiled, pixel-perfect email preview. Switch back to <strong>Visual Canvas</strong> to click and edit any block.</p>
              <button
                type="button"
                className="button button-primary button-sm mt-3"
                onClick={() => setStudioViewMode('canvas')}
              >
                <LayoutTemplate size={13} /> Switch to Visual Canvas
              </button>
            </div>
          ) : selectedBlock ? (
            <div className="inspector-fields-scroll">
              <div className="inspector-head">
                <div>
                  <strong>{selectedBlock.type.replace('_', ' ').toUpperCase()}</strong>
                  <p>Customize content & visual properties</p>
                </div>
                <button
                  type="button"
                  className="icon-close-btn"
                  onClick={() => setSelectedBlockId(null)}
                >
                  <X size={15} />
                </button>
              </div>

              {/* Inspector Content according to Block Type */}
              <BlockInspectorForm
                block={selectedBlock}
                onUpdate={handleUpdateBlockData}
              />
            </div>
          ) : (
            <div className="inspector-empty-state">
              <Settings size={32} color="#cbd5e1" />
              <h4>No Block Selected</h4>
              <p>Click on any element in the middle canvas to inspect and edit its properties.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

/* =========================================================================
   BLOCK RENDERER COMPONENT (LIVE PREVIEW IN CANVAS)
   ========================================================================= */

function BlockRenderer({ block }: { block: EmailBlock }) {
  const d = block.data

  switch (block.type) {
    case 'header':
      return (
        <div
          className="border-b border-b-[#f1f5f9]" style={{ padding: `${d.paddingY || 24}px 28px`, backgroundColor: d.bgColor || '#ffffff', textAlign: d.align || 'center' }}
        >
          {d.logoUrl ? (
            <img
              src={d.logoUrl}
              alt={d.brandName || ''}
              className="max-w-[220px] h-auto inline-block mb-2" style={{ maxHeight: `${d.logoHeight || 44}px` }}
            />
          ) : (
            <div
              className="inline-block py-2 px-[18px] rounded-[10px] bg-[linear-gradient(135deg,#1374f8,#075ce0)] text-[#ffffff] text-[18px] font-extrabold tracking-[1px] shadow-[0_4px_12px_rgba(19,_116,_248,_0.25)]"
            >
              {d.brandName || 'NANOMAILER'}
            </div>
          )}
          {d.tagline && (
            <div className="mt-1.5">
              <span
                className="inline-block text-[11px] font-semibold tracking-[1px] uppercase bg-[#eef2ff] dark:bg-[rgba(59,130,246,0.15)] py-[3px] px-2.5 rounded-[20px]" style={{ color: d.taglineColor || '#4338ca' }}
              >
                {d.tagline}
              </span>
            </div>
          )}
        </div>
      )

    case 'heading': {
      const Tag = (['h1', 'h2', 'h3', 'h4'].includes(d.level) ? d.level : 'h1') as any
      const weight = d.fontWeight === 'normal' ? 400 : d.fontWeight === 'medium' ? 500 : 750
      return (
        <div
          style={{
            padding: `${d.paddingTop ?? 20}px 28px ${d.paddingBottom ?? 10}px`,
            textAlign: d.align || 'center',
            backgroundColor: d.bgColor || '#ffffff',
          }}
        >
          <Tag
            className="m-0" style={{ fontSize: `${d.fontSize || 24}px`, fontWeight: weight, color: d.color || '#0f172a', lineHeight: d.lineHeight || 1.3 }}
          >
            {d.text || 'Heading Title'}
          </Tag>
        </div>
      )
    }

    case 'text':
      return (
        <div
          style={{
            padding: `${d.paddingY || 12}px 28px`,
            textAlign: d.align || 'left',
            backgroundColor: d.bgColor || '#ffffff',
          }}
        >
          <p
            className="m-0" style={{ fontSize: `${d.fontSize || 15}px`, lineHeight: d.lineHeight || 1.6, color: d.color || '#475569', whiteSpace: 'pre-line', textAlign: d.align || 'left' }}
          >
            {d.content || 'Enter your text message here...'}
          </p>
        </div>
      )

    case 'button':
      return (
        <div style={{ padding: `${d.paddingY || 14}px 28px 20px`, textAlign: d.align || 'center' }}>
          <span
            className={`font-semibold no-underline shadow-[0_2px_6px_rgba(19,_116,_248,_0.2)] text-center ${(d.fullWidth) ? "block" : "inline-block"}`} style={{ padding: `${d.paddingY || 12}px ${d.paddingX || 28}px`, backgroundColor: d.bgColor || '#1374f8', color: d.textColor || '#ffffff', fontSize: `${d.fontSize || 15}px`, borderRadius: `${d.borderRadius || 8}px` }}
          >
            {d.text || 'Click Button'}
          </span>
        </div>
      )

    case 'image':
      return (
        <div style={{ padding: `${d.paddingY || 12}px 28px`, textAlign: d.align || 'center' }}>
          <img
            src={d.url}
            alt={d.alt || ''}
            className="block max-w-full h-auto" style={{ width: d.width || '100%', borderRadius: `${d.borderRadius || 8}px`, margin: d.align === 'center' ? '0 auto' : d.align === 'right' ? '0 0 0 auto' : '0 auto 0 0' }}
          />
          {d.caption && (
            <p className="mt-1.5 mx-0 mb-0 text-[12px] text-[#64748b] dark:text-[#94a3b8]" style={{ textAlign: d.align || 'center' }}>
              {d.caption}
            </p>
          )}
        </div>
      )

    case 'two_column':
      return (
        <div
          className="grid grid-cols-[1fr_1fr] gap-3.5 py-3.5 px-7"
        >
          <div
            className="p-3.5" style={{ backgroundColor: d.cardBgColor || '#f8fafc', border: `1px solid ${d.cardBorderColor || '#e2e8f0'}`, borderRadius: `${d.borderRadius || 8}px` }}
          >
            {d.col1Img && (
              <img
                src={d.col1Img}
                alt=""
                className="w-full h-[110px] object-cover rounded-[6px] mb-2.5"
              />
            )}
            <h4 className="mt-0 mx-0 mb-1 text-[14px] font-bold" style={{ color: d.titleColor || '#0f172a' }}>
              {d.col1Title}
            </h4>
            <p className="mt-0 mx-0 mb-2.5 text-[12.5px] leading-[1.5]" style={{ color: d.textColor || '#64748b', whiteSpace: 'pre-line' }}>
              {d.col1Text}
            </p>
            {d.col1BtnText && (
              <span
                className="inline-block py-1.5 px-3 text-[11.5px] font-semibold rounded-[4px]" style={{ color: d.btnTextColor || '#ffffff', backgroundColor: d.btnBgColor || '#1374f8' }}
              >
                {d.col1BtnText}
              </span>
            )}
          </div>
          <div
            className="p-3.5" style={{ backgroundColor: d.cardBgColor || '#f8fafc', border: `1px solid ${d.cardBorderColor || '#e2e8f0'}`, borderRadius: `${d.borderRadius || 8}px` }}
          >
            {d.col2Img && (
              <img
                src={d.col2Img}
                alt=""
                className="w-full h-[110px] object-cover rounded-[6px] mb-2.5"
              />
            )}
            <h4 className="mt-0 mx-0 mb-1 text-[14px] font-bold" style={{ color: d.titleColor || '#0f172a' }}>
              {d.col2Title}
            </h4>
            <p className="mt-0 mx-0 mb-2.5 text-[12.5px] leading-[1.5]" style={{ color: d.textColor || '#64748b', whiteSpace: 'pre-line' }}>
              {d.col2Text}
            </p>
            {d.col2BtnText && (
              <span
                className="inline-block py-1.5 px-3 text-[11.5px] font-semibold rounded-[4px]" style={{ color: d.btnTextColor || '#ffffff', backgroundColor: d.btnBgColor || '#1374f8' }}
              >
                {d.col2BtnText}
              </span>
            )}
          </div>
        </div>
      )

    case 'three_column':
      return (
        <div
          className="grid grid-cols-[repeat(3,_1fr)] gap-2.5 py-3.5 px-7"
        >
          {[
            { img: d.col1Img, title: d.col1Title, text: d.col1Text, btn: d.col1BtnText },
            { img: d.col2Img, title: d.col2Title, text: d.col2Text, btn: d.col2BtnText },
            { img: d.col3Img, title: d.col3Title, text: d.col3Text, btn: d.col3BtnText },
          ].map((col, idx) => (
            <div
              key={idx}
              className="p-3 text-center" style={{ backgroundColor: d.cardBgColor || '#f8fafc', border: `1px solid ${d.cardBorderColor || '#e2e8f0'}`, borderRadius: `${d.borderRadius || 8}px` }}
            >
              {col.img && (
                <img
                  src={col.img}
                  alt=""
                  className="w-full h-[85px] object-cover rounded-[6px] mb-2 block"
                />
              )}
              <h5 className="mt-0 mx-0 mb-1 text-[13px] font-[650]" style={{ color: d.titleColor || '#0f172a' }}>
                {col.title}
              </h5>
              <p className="mt-0 mx-0 mb-1.5 text-[11.5px] leading-[1.4]" style={{ color: d.textColor || '#64748b', whiteSpace: 'pre-line' }}>
                {col.text}
              </p>
              {col.btn && (
                <span
                  className="inline-block py-1 px-2 text-[10.5px] font-semibold text-[#ffffff] bg-[#1374f8] rounded-[4px]"
                >
                  {col.btn}
                </span>
              )}
            </div>
          ))}
        </div>
      )

    case 'callout':
      return (
        <div className="py-3 px-7">
          <div
            className="py-4 px-[18px]" style={{ backgroundColor: d.bgColor || '#eff6ff', borderLeft: d.borderColor ? `4px solid ${d.borderColor}` : 'none', borderRadius: `${d.borderRadius || 6}px` }}
          >
            {d.title && (
              <h4
                className="mt-0 mx-0 mb-1.5 text-[14px] font-[650] flex items-center gap-1.5" style={{ color: d.titleColor || '#0f172a' }}
              >
                {d.iconEmoji && <span>{d.iconEmoji}</span>} {d.title}
              </h4>
            )}
            <p
              className="m-0 text-[13.5px] leading-[1.6]" style={{ color: d.textColor || '#334155', whiteSpace: 'pre-line' }}
            >
              {d.text}
            </p>
          </div>
        </div>
      )

    case 'quote': {
      const stars = '★'.repeat(Number(d.stars) || 5)
      return (
        <div className="py-3.5 px-7">
          <div
            className="border border-solid border-[#e2e8f0] dark:border-[#475569] py-[18px] px-5" style={{ backgroundColor: d.bgColor || '#f8fafc', borderRadius: `${d.borderRadius || 8}px`, textAlign: d.align || 'left' }}
          >
            <div className="text-[#f59e0b] text-[15px] mb-2">{stars}</div>
            <p
              className="mt-0 mx-0 mb-3 text-[14px] leading-[1.6]" style={{ fontStyle: 'italic', color: d.textColor || '#0f172a' }}
            >
              {d.quote}
            </p>
            <div
              className={`flex items-center gap-2.5 ${(d.align === 'center') ? "justify-center" : "justify-start"}`} 
            >
              {d.avatar && (
                <img
                  src={d.avatar}
                  alt={d.author || ''}
                  className="w-[38px] h-[38px] rounded-full object-cover"
                />
              )}
              <div>
                <strong className="block text-[13px] text-[#0f172a] dark:text-[#f8fafc]">
                  {d.author || 'Customer Name'}
                </strong>
                <span className="text-[11.5px] text-[#64748b] dark:text-[#94a3b8]">{d.role || ''}</span>
              </div>
            </div>
          </div>
        </div>
      )
    }

    case 'video':
      return (
        <div className="py-3.5 px-7" style={{ textAlign: d.align || 'center' }}>
          <div className="relative inline-block max-w-full">
            <img
              src={d.thumbnailUrl}
              alt={d.title || ''}
              className="w-full max-w-[544px] h-auto rounded-[8px] block"
            />
            {d.showPlayButton !== false && (
              <div
                className="absolute inset-0 grid place-items-center bg-[rgba(15,_23,_42,_0.25)] rounded-[8px]"
              >
                <div
                  className="w-12 h-12 rounded-full bg-[#dc2626] grid place-items-center text-[#ffffff] shadow-[0_4px_14px_rgba(0,0,0,0.3)]"
                >
                  <Play size={22} fill="#ffffff" className="ml-[3px]" />
                </div>
              </div>
            )}
          </div>
          {d.title && (
            <h4 className="mt-2 mx-0 mb-0 text-[14px] font-[650] text-[#0f172a] dark:text-[#f8fafc]">
              {d.title}
            </h4>
          )}
        </div>
      )

    case 'divider':
      return (
        <div style={{ padding: `${d.spacing || 20}px 28px` }}>
          <hr
            className="border-0 my-0 mx-auto" style={{ borderTop: `${d.thickness || 1}px ${d.style || 'solid'} ${d.color || '#e2e8f0'}`, width: d.width || '100%' }}
          />
        </div>
      )

    case 'spacer':
      return <div style={{ height: `${d.height || 24}px`, backgroundColor: d.bgColor || 'transparent' }} />

    case 'social':
      return (
        <div className="py-4 px-7 text-[13px]" style={{ textAlign: d.align || 'center' }}>
          {[
            d.twitter && 'X (Twitter)',
            d.linkedin && 'LinkedIn',
            d.github && 'GitHub',
            d.facebook && 'Facebook',
            d.instagram && 'Instagram',
            d.youtube && 'YouTube',
            d.website && 'Website',
          ]
            .filter(Boolean)
            .map((name, i) => (
              <span key={i} className="font-semibold my-0 mx-2" style={{ color: d.linkColor || '#1374f8' }}>
                {name}
              </span>
            ))}
        </div>
      )

    case 'footer':
      return (
        <div
          className={`py-6 px-7 ${(d.borderTop !== false) ? "border-t border-t-[#f1f5f9]" : "border-t-0"}`} style={{ backgroundColor: d.bgColor || '#f8fafc', textAlign: d.align || 'center' }}
        >
          <p className="mt-0 mx-0 mb-1 text-[12px] font-semibold text-[#475569] dark:text-[#cbd5e1]">
            {d.companyName}
          </p>
          <p className="mt-0 mx-0 mb-2 text-[11px]" style={{ color: d.color || '#94a3b8' }}>
            {d.address}
          </p>
          <p className="mt-0 mx-0 mb-1.5 text-[11px]" style={{ color: d.color || '#94a3b8' }}>
            {d.unsubscribeText}
          </p>
          <small className="text-[10.5px] text-[#cbd5e1]">{d.copyright}</small>
        </div>
      )

    case 'html':
      return (
        <div
          style={{
            padding: `${d.padding ?? 16}px 28px`,
            backgroundColor: d.bgColor || '#ffffff',
          }}
          dangerouslySetInnerHTML={{ __html: d.code || '' }}
        />
      )

    default:
      return null
  }
}

/* =========================================================================
   IMAGE UPLOAD COMPONENT (COMPUTER UPLOAD + DRAG-DROP + URL + PREVIEW)
   ========================================================================= */

interface ImageUploadFieldProps {
  label: string
  value: string
  onChange: (val: string) => void
  placeholder?: string
  helpText?: string
}

function ImageUploadField({
  label,
  value,
  onChange,
  placeholder = 'https://... or choose from computer',
  helpText,
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleProcessFile = async (file: File) => {
    if (!file) return
    setErrorMsg(null)
    setIsUploading(true)
    try {
      const url = await uploadMediaImage(file)
      onChange(url)
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to upload image.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleProcessFile(file)
    }
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      handleProcessFile(file)
    }
  }

  return (
    <div className="inspector-image-control">
      <div className="inspector-image-header">
        <label className="inspector-image-label">{label}</label>
        {value && (
          <button
            type="button"
            className="clear-image-link"
            onClick={() => {
              onChange('')
              setErrorMsg(null)
            }}
            title="Remove image"
          >
            <Trash2 size={12} /> Clear
          </button>
        )}
      </div>

      {/* Preview Card if image is present */}
      {value ? (
        <div className="inspector-image-preview-card">
          <div className="preview-img-wrapper">
            <img src={value} alt="Preview" className="preview-thumb-img" />
          </div>
          <div className="preview-actions">
            <button
              type="button"
              className="change-image-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              <Upload size={13} />
              <span>{isUploading ? 'Uploading...' : 'Change Image'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Upload Drag & Drop Area */
        <div
          className={`image-dropzone-uploader ${dragOver ? 'drag-over' : ''} ${
            isUploading ? 'is-uploading' : ''
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
        >
          {isUploading ? (
            <div className="uploader-status">
              <Loader2 size={18} className="animate-spin text-blue-600" />
              <span>Uploading image...</span>
            </div>
          ) : (
            <div className="uploader-status">
              <Upload size={18} className="upload-icon" />
              <div className="uploader-text">
                <strong>Upload from Computer</strong> or drag & drop
              </div>
              <small className="uploader-hint">PNG, JPG, WebP, GIF (Max 5MB)</small>
            </div>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
      />

      {/* Direct URL Input fallback */}
      <div className="image-url-input-wrap">
        <div className="url-input-icon">
          <LinkIcon size={12} />
        </div>
        <input
          type="url"
          value={value || ''}
          onChange={(e) => {
            onChange(e.target.value)
            setErrorMsg(null)
          }}
          placeholder={placeholder}
          className="image-url-field"
        />
      </div>

      {errorMsg && <p className="image-upload-error">{errorMsg}</p>}
      {helpText && <span className="inspector-hint-text">{helpText}</span>}
    </div>
  )
}

/* =========================================================================
   BLOCK INSPECTOR FORM (RIGHT PANEL CONTROLS - FULL A-Z PROPERTY EDITING)
   ========================================================================= */

function BlockInspectorForm({
  block,
  onUpdate,
}: {
  block: EmailBlock
  onUpdate: (field: string, val: any) => void
}) {
  const d = block.data

  switch (block.type) {
    case 'header':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Brand Content</div>
          <ImageUploadField
            label="Brand Logo Image (Optional)"
            value={d.logoUrl || ''}
            onChange={(val) => onUpdate('logoUrl', val)}
            placeholder="https://... or upload logo from computer"
            helpText="Displayed above brand title in header"
          />

          {d.logoUrl && (
            <>
              <label>Logo Max Height ({d.logoHeight || 44}px)</label>
              <input
                type="range"
                min={20}
                max={100}
                value={d.logoHeight || 44}
                onChange={(e) => onUpdate('logoHeight', Number(e.target.value))}
              />
            </>
          )}

          <label>Brand / Company Name</label>
          <input
            type="text"
            value={d.brandName || ''}
            onChange={(e) => onUpdate('brandName', e.target.value)}
            placeholder="e.g. NANOMAILER"
          />

          <label>Tagline / Subheader</label>
          <input
            type="text"
            value={d.tagline || ''}
            onChange={(e) => onUpdate('tagline', e.target.value)}
            placeholder="e.g. High-Performance Email Infrastructure"
          />

          <div className="inspector-section-label">Styling &amp; Colors</div>
          <div className="inspector-field-row">
            <div>
              <label>Brand Text Color</label>
              <input
                type="color"
                value={d.textColor || '#0f172a'}
                onChange={(e) => onUpdate('textColor', e.target.value)}
              />
            </div>
            <div>
              <label>Tagline Color</label>
              <input
                type="color"
                value={d.taglineColor || '#64748b'}
                onChange={(e) => onUpdate('taglineColor', e.target.value)}
              />
            </div>
          </div>

          <label>Header Background Color</label>
          <input
            type="color"
            value={d.bgColor || '#ffffff'}
            onChange={(e) => onUpdate('bgColor', e.target.value)}
          />

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>

          <label>Vertical Padding ({d.paddingY || 24}px)</label>
          <input
            type="range"
            min={10}
            max={60}
            value={d.paddingY || 24}
            onChange={(e) => onUpdate('paddingY', Number(e.target.value))}
          />
        </div>
      )

    case 'heading':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Heading Content</div>
          <label>Heading Text</label>
          <input
            type="text"
            value={d.text || ''}
            onChange={(e) => onUpdate('text', e.target.value)}
            placeholder="Enter title text..."
          />

          <div className="inspector-field-row">
            <div>
              <label>Heading Level</label>
              <select
                value={d.level || 'h1'}
                onChange={(e) => onUpdate('level', e.target.value)}
              >
                <option value="h1">H1 (Main Headline)</option>
                <option value="h2">H2 (Section Header)</option>
                <option value="h3">H3 (Sub-section)</option>
                <option value="h4">H4 (Minor Heading)</option>
              </select>
            </div>
            <div>
              <label>Font Weight</label>
              <select
                value={d.fontWeight || 'bold'}
                onChange={(e) => onUpdate('fontWeight', e.target.value)}
              >
                <option value="normal">Normal (400)</option>
                <option value="medium">Medium (500)</option>
                <option value="bold">Bold (700)</option>
              </select>
            </div>
          </div>

          <div className="inspector-section-label">Typography &amp; Layout</div>
          <label>Font Size ({d.fontSize || 24}px)</label>
          <input
            type="range"
            min={14}
            max={48}
            value={d.fontSize || 24}
            onChange={(e) => onUpdate('fontSize', Number(e.target.value))}
          />

          <label>Line Height ({d.lineHeight || 1.3})</label>
          <input
            type="range"
            min={10}
            max={22}
            step={1}
            value={Math.round((d.lineHeight || 1.3) * 10)}
            onChange={(e) => onUpdate('lineHeight', Number(e.target.value) / 10)}
          />

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>

          <div className="inspector-section-label">Colors &amp; Spacing</div>
          <div className="inspector-field-row">
            <div>
              <label>Text Color</label>
              <input
                type="color"
                value={d.color || '#0f172a'}
                onChange={(e) => onUpdate('color', e.target.value)}
              />
            </div>
            <div>
              <label>Background Color</label>
              <input
                type="color"
                value={d.bgColor === 'transparent' ? '#ffffff' : d.bgColor || '#ffffff'}
                onChange={(e) => onUpdate('bgColor', e.target.value)}
              />
            </div>
          </div>

          <div className="inspector-field-row">
            <div>
              <label>Top Gap ({d.paddingTop ?? 20}px)</label>
              <input
                type="range"
                min={0}
                max={50}
                value={d.paddingTop ?? 20}
                onChange={(e) => onUpdate('paddingTop', Number(e.target.value))}
              />
            </div>
            <div>
              <label>Bottom Gap ({d.paddingBottom ?? 10}px)</label>
              <input
                type="range"
                min={0}
                max={50}
                value={d.paddingBottom ?? 10}
                onChange={(e) => onUpdate('paddingBottom', Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      )

    case 'text':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Paragraph Content</div>
          <label>Text Content (Markdown &amp; Merge tags supported)</label>
          <textarea
            rows={6}
            value={d.content || ''}
            onChange={(e) => onUpdate('content', e.target.value)}
            placeholder="Type body paragraphs or copy-paste content..."
          />

          <div className="inspector-section-label">Typography &amp; Layout</div>
          <label>Font Size ({d.fontSize || 15}px)</label>
          <input
            type="range"
            min={12}
            max={26}
            value={d.fontSize || 15}
            onChange={(e) => onUpdate('fontSize', Number(e.target.value))}
          />

          <label>Line Spacing ({d.lineHeight || 1.6})</label>
          <input
            type="range"
            min={12}
            max={24}
            step={1}
            value={Math.round((d.lineHeight || 1.6) * 10)}
            onChange={(e) => onUpdate('lineHeight', Number(e.target.value) / 10)}
          />

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>

          <div className="inspector-section-label">Colors &amp; Spacing</div>
          <div className="inspector-field-row">
            <div>
              <label>Text Color</label>
              <input
                type="color"
                value={d.color || '#475569'}
                onChange={(e) => onUpdate('color', e.target.value)}
              />
            </div>
            <div>
              <label>Background</label>
              <input
                type="color"
                value={d.bgColor === 'transparent' ? '#ffffff' : d.bgColor || '#ffffff'}
                onChange={(e) => onUpdate('bgColor', e.target.value)}
              />
            </div>
          </div>

          <label>Vertical Spacing ({d.paddingY || 12}px)</label>
          <input
            type="range"
            min={4}
            max={40}
            value={d.paddingY || 12}
            onChange={(e) => onUpdate('paddingY', Number(e.target.value))}
          />
        </div>
      )

    case 'quote':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Testimonial Content</div>
          <label>Quote Text</label>
          <textarea
            rows={4}
            value={d.quote || ''}
            onChange={(e) => onUpdate('quote', e.target.value)}
            placeholder="“Enter customer review or testimonial quote...”"
          />

          <div className="inspector-field-row">
            <div>
              <label>Author Name</label>
              <input
                type="text"
                value={d.author || ''}
                onChange={(e) => onUpdate('author', e.target.value)}
                placeholder="e.g. Sarah Lind"
              />
            </div>
            <div>
              <label>Title / Role</label>
              <input
                type="text"
                value={d.role || ''}
                onChange={(e) => onUpdate('role', e.target.value)}
                placeholder="e.g. VP Engineering at SaaSFlow"
              />
            </div>
          </div>

          <ImageUploadField
            label="Author Avatar Image"
            value={d.avatar || ''}
            onChange={(val) => onUpdate('avatar', val)}
            placeholder="https://... or upload photo from computer"
            helpText="Small circular photo of quote author"
          />

          <label>Star Rating ({d.stars || 5} Stars)</label>
          <input
            type="range"
            min={1}
            max={5}
            value={d.stars || 5}
            onChange={(e) => onUpdate('stars', Number(e.target.value))}
          />

          <div className="inspector-section-label">Card Styling</div>
          <div className="inspector-field-row">
            <div>
              <label>Card Background</label>
              <input
                type="color"
                value={d.bgColor || '#f8fafc'}
                onChange={(e) => onUpdate('bgColor', e.target.value)}
              />
            </div>
            <div>
              <label>Quote Text Color</label>
              <input
                type="color"
                value={d.textColor || '#0f172a'}
                onChange={(e) => onUpdate('textColor', e.target.value)}
              />
            </div>
          </div>

          <label>Card Corner Radius ({d.borderRadius || 8}px)</label>
          <input
            type="range"
            min={0}
            max={24}
            value={d.borderRadius || 8}
            onChange={(e) => onUpdate('borderRadius', Number(e.target.value))}
          />

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : <AlignCenter size={14} />}
              </button>
            ))}
          </div>
        </div>
      )

    case 'button':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Button Action &amp; Label</div>
          <label>Button Label Text</label>
          <input
            type="text"
            value={d.text || ''}
            onChange={(e) => onUpdate('text', e.target.value)}
            placeholder="e.g. Explore Features →"
          />

          <label>Destination Link URL</label>
          <input
            type="url"
            value={d.url || ''}
            onChange={(e) => onUpdate('url', e.target.value)}
            placeholder="https://yourdomain.com/landing-page"
          />

          <div className="inspector-section-label">Button Colors</div>
          <div className="inspector-field-row">
            <div>
              <label>Button Color</label>
              <input
                type="color"
                value={d.bgColor || '#1374f8'}
                onChange={(e) => onUpdate('bgColor', e.target.value)}
              />
            </div>
            <div>
              <label>Text Color</label>
              <input
                type="color"
                value={d.textColor || '#ffffff'}
                onChange={(e) => onUpdate('textColor', e.target.value)}
              />
            </div>
          </div>

          <div className="inspector-section-label">Dimensions &amp; Shape</div>
          <label>Font Size ({d.fontSize || 15}px)</label>
          <input
            type="range"
            min={12}
            max={22}
            value={d.fontSize || 15}
            onChange={(e) => onUpdate('fontSize', Number(e.target.value))}
          />

          <label>Corner Radius ({d.borderRadius || 8}px)</label>
          <input
            type="range"
            min={0}
            max={36}
            value={d.borderRadius || 8}
            onChange={(e) => onUpdate('borderRadius', Number(e.target.value))}
          />

          <div className="inspector-field-row">
            <div>
              <label>Vertical Padding ({d.paddingY || 12}px)</label>
              <input
                type="range"
                min={6}
                max={26}
                value={d.paddingY || 12}
                onChange={(e) => onUpdate('paddingY', Number(e.target.value))}
              />
            </div>
            <div>
              <label>Horizontal Padding ({d.paddingX || 28}px)</label>
              <input
                type="range"
                min={12}
                max={50}
                value={d.paddingX || 28}
                onChange={(e) => onUpdate('paddingX', Number(e.target.value))}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer mt-1.5">
            <input
              type="checkbox"
              checked={!!d.fullWidth}
              onChange={(e) => onUpdate('fullWidth', e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-[12.5px] font-semibold text-[#0f172a] dark:text-[#f8fafc]">
              Full-Width Button (100% width)
            </span>
          </label>

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>
        </div>
      )

    case 'image':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Image Source</div>
          <ImageUploadField
            label="Image Media (Computer Upload or URL)"
            value={d.url || ''}
            onChange={(val) => onUpdate('url', val)}
            placeholder="https://... or click upload"
            helpText="Upload PNG, JPG, GIF or paste high-res CDN URL"
          />

          <label>Alt Description Text (For accessibility &amp; SEO)</label>
          <input
            type="text"
            value={d.alt || ''}
            onChange={(e) => onUpdate('alt', e.target.value)}
            placeholder="Describe image for screen readers..."
          />

          <label>Click Through Link URL (Optional)</label>
          <input
            type="url"
            value={d.link || ''}
            onChange={(e) => onUpdate('link', e.target.value)}
            placeholder="https://yourstore.com/product"
          />

          <div className="inspector-section-label">Dimensions &amp; Styling</div>
          <label>Image Width ({d.width || '100%'})</label>
          <select
            value={d.width || '100%'}
            onChange={(e) => onUpdate('width', e.target.value)}
          >
            <option value="100%">100% (Full Container)</option>
            <option value="85%">85% Width</option>
            <option value="70%">70% Width</option>
            <option value="50%">50% Half-Width</option>
            <option value="400px">Fixed 400px</option>
            <option value="320px">Fixed 320px</option>
          </select>

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>

          <label>Corner Radius ({d.borderRadius || 8}px)</label>
          <input
            type="range"
            min={0}
            max={32}
            value={d.borderRadius || 8}
            onChange={(e) => onUpdate('borderRadius', Number(e.target.value))}
          />

          <label>Image Caption Text (Optional)</label>
          <input
            type="text"
            value={d.caption || ''}
            onChange={(e) => onUpdate('caption', e.target.value)}
            placeholder="Caption displayed below image..."
          />

          <label>Vertical Spacing ({d.paddingY || 14}px)</label>
          <input
            type="range"
            min={4}
            max={40}
            value={d.paddingY || 14}
            onChange={(e) => onUpdate('paddingY', Number(e.target.value))}
          />
        </div>
      )

    case 'video':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Video Details</div>
          <ImageUploadField
            label="Video Thumbnail Image"
            value={d.thumbnailUrl || ''}
            onChange={(val) => onUpdate('thumbnailUrl', val)}
            placeholder="https://... or upload poster image"
            helpText="Displayed as the high-res poster image"
          />

          <label>Video Watch URL (YouTube / Vimeo / Loom / Custom)</label>
          <input
            type="url"
            value={d.videoUrl || ''}
            onChange={(e) => onUpdate('videoUrl', e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
          />

          <label>Video Title</label>
          <input
            type="text"
            value={d.title || ''}
            onChange={(e) => onUpdate('title', e.target.value)}
            placeholder="e.g. Watch Product Demo & Setup Guide"
          />

          <label>Duration Badge (Optional)</label>
          <input
            type="text"
            value={d.duration || ''}
            onChange={(e) => onUpdate('duration', e.target.value)}
            placeholder="e.g. 4:15"
          />

          <label className="flex items-center gap-2 cursor-pointer mt-1.5">
            <input
              type="checkbox"
              checked={d.showPlayButton !== false}
              onChange={(e) => onUpdate('showPlayButton', e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-[12.5px] font-semibold text-[#0f172a] dark:text-[#f8fafc]">
              Show Red Play Button Overlay
            </span>
          </label>

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>
        </div>
      )

    case 'two_column':
      return (
        <div className="inspector-group">
          {/* Column 1 Controls */}
          <div className="inspector-column-card">
            <div className="column-card-badge">Column 1 (Left Card)</div>
            <ImageUploadField
              label="Column 1 Image"
              value={d.col1Img || ''}
              onChange={(val) => onUpdate('col1Img', val)}
              placeholder="https://... or upload photo"
            />
            <label className="mt-1.5">Column 1 Title</label>
            <input
              type="text"
              value={d.col1Title || ''}
              onChange={(e) => onUpdate('col1Title', e.target.value)}
              placeholder="e.g. Sub-second Relay"
            />
            <label>Column 1 Description</label>
            <textarea
              rows={2}
              value={d.col1Text || ''}
              onChange={(e) => onUpdate('col1Text', e.target.value)}
              placeholder="Short feature description..."
            />
            <label>Column 1 Button Label (Optional)</label>
            <input
              type="text"
              value={d.col1BtnText || ''}
              onChange={(e) => onUpdate('col1BtnText', e.target.value)}
              placeholder="e.g. Learn More"
            />
            <label>Column 1 Button Link</label>
            <input
              type="url"
              value={d.col1Link || ''}
              onChange={(e) => onUpdate('col1Link', e.target.value)}
              placeholder="https://..."
            />
          </div>

          {/* Column 2 Controls */}
          <div className="inspector-column-card">
            <div className="column-card-badge">Column 2 (Right Card)</div>
            <ImageUploadField
              label="Column 2 Image"
              value={d.col2Img || ''}
              onChange={(val) => onUpdate('col2Img', val)}
              placeholder="https://... or upload photo"
            />
            <label className="mt-1.5">Column 2 Title</label>
            <input
              type="text"
              value={d.col2Title || ''}
              onChange={(e) => onUpdate('col2Title', e.target.value)}
              placeholder="e.g. Live Insights"
            />
            <label>Column 2 Description</label>
            <textarea
              rows={2}
              value={d.col2Text || ''}
              onChange={(e) => onUpdate('col2Text', e.target.value)}
              placeholder="Short feature description..."
            />
            <label>Column 2 Button Label (Optional)</label>
            <input
              type="text"
              value={d.col2BtnText || ''}
              onChange={(e) => onUpdate('col2BtnText', e.target.value)}
              placeholder="e.g. Learn More"
            />
            <label>Column 2 Button Link</label>
            <input
              type="url"
              value={d.col2Link || ''}
              onChange={(e) => onUpdate('col2Link', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="inspector-section-label">Columns Card Styling</div>
          <div className="inspector-field-row">
            <div>
              <label>Card Background</label>
              <input
                type="color"
                value={d.cardBgColor || '#f8fafc'}
                onChange={(e) => onUpdate('cardBgColor', e.target.value)}
              />
            </div>
            <div>
              <label>Border Color</label>
              <input
                type="color"
                value={d.cardBorderColor || '#e2e8f0'}
                onChange={(e) => onUpdate('cardBorderColor', e.target.value)}
              />
            </div>
          </div>

          <div className="inspector-field-row">
            <div>
              <label>Title Color</label>
              <input
                type="color"
                value={d.titleColor || '#0f172a'}
                onChange={(e) => onUpdate('titleColor', e.target.value)}
              />
            </div>
            <div>
              <label>Description Color</label>
              <input
                type="color"
                value={d.textColor || '#64748b'}
                onChange={(e) => onUpdate('textColor', e.target.value)}
              />
            </div>
          </div>

          <div className="inspector-field-row">
            <div>
              <label>Button Background</label>
              <input
                type="color"
                value={d.btnBgColor || '#1374f8'}
                onChange={(e) => onUpdate('btnBgColor', e.target.value)}
              />
            </div>
            <div>
              <label>Button Text Color</label>
              <input
                type="color"
                value={d.btnTextColor || '#ffffff'}
                onChange={(e) => onUpdate('btnTextColor', e.target.value)}
              />
            </div>
          </div>

          <label>Card Corner Radius ({d.borderRadius || 8}px)</label>
          <input
            type="range"
            min={0}
            max={20}
            value={d.borderRadius || 8}
            onChange={(e) => onUpdate('borderRadius', Number(e.target.value))}
          />
        </div>
      )

    case 'three_column':
      return (
        <div className="inspector-group">
          {/* Column 1 */}
          <div className="inspector-column-card">
            <div className="column-card-badge">Column 1</div>
            <ImageUploadField
              label="Column 1 Image"
              value={d.col1Img || ''}
              onChange={(val) => onUpdate('col1Img', val)}
              placeholder="https://... or upload photo"
            />
            <label className="mt-1.5">Column 1 Title</label>
            <input
              type="text"
              value={d.col1Title || ''}
              onChange={(e) => onUpdate('col1Title', e.target.value)}
              placeholder="e.g. ⚡ 99.9% Uptime"
            />
            <label>Column 1 Description</label>
            <textarea
              rows={2}
              value={d.col1Text || ''}
              onChange={(e) => onUpdate('col1Text', e.target.value)}
              placeholder="Brief description..."
            />
            <label>Button Label (Optional)</label>
            <input
              type="text"
              value={d.col1BtnText || ''}
              onChange={(e) => onUpdate('col1BtnText', e.target.value)}
              placeholder="e.g. View"
            />
            <label>Button Link</label>
            <input
              type="url"
              value={d.col1Link || ''}
              onChange={(e) => onUpdate('col1Link', e.target.value)}
              placeholder="https://..."
            />
          </div>

          {/* Column 2 */}
          <div className="inspector-column-card">
            <div className="column-card-badge">Column 2</div>
            <ImageUploadField
              label="Column 2 Image"
              value={d.col2Img || ''}
              onChange={(val) => onUpdate('col2Img', val)}
              placeholder="https://... or upload photo"
            />
            <label className="mt-1.5">Column 2 Title</label>
            <input
              type="text"
              value={d.col2Title || ''}
              onChange={(e) => onUpdate('col2Title', e.target.value)}
              placeholder="e.g. 🔒 Automated DMARC"
            />
            <label>Column 2 Description</label>
            <textarea
              rows={2}
              value={d.col2Text || ''}
              onChange={(e) => onUpdate('col2Text', e.target.value)}
              placeholder="Brief description..."
            />
            <label>Button Label (Optional)</label>
            <input
              type="text"
              value={d.col2BtnText || ''}
              onChange={(e) => onUpdate('col2BtnText', e.target.value)}
              placeholder="e.g. View"
            />
            <label>Button Link</label>
            <input
              type="url"
              value={d.col2Link || ''}
              onChange={(e) => onUpdate('col2Link', e.target.value)}
              placeholder="https://..."
            />
          </div>

          {/* Column 3 */}
          <div className="inspector-column-card">
            <div className="column-card-badge">Column 3</div>
            <ImageUploadField
              label="Column 3 Image"
              value={d.col3Img || ''}
              onChange={(val) => onUpdate('col3Img', val)}
              placeholder="https://... or upload photo"
            />
            <label className="mt-1.5">Column 3 Title</label>
            <input
              type="text"
              value={d.col3Title || ''}
              onChange={(e) => onUpdate('col3Title', e.target.value)}
              placeholder="e.g. 📈 Growth"
            />
            <label>Column 3 Description</label>
            <textarea
              rows={2}
              value={d.col3Text || ''}
              onChange={(e) => onUpdate('col3Text', e.target.value)}
              placeholder="Brief description..."
            />
            <label>Button Label (Optional)</label>
            <input
              type="text"
              value={d.col3BtnText || ''}
              onChange={(e) => onUpdate('col3BtnText', e.target.value)}
              placeholder="e.g. View"
            />
            <label>Button Link</label>
            <input
              type="url"
              value={d.col3Link || ''}
              onChange={(e) => onUpdate('col3Link', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="inspector-section-label">Columns Card Styling</div>
          <div className="inspector-field-row">
            <div>
              <label>Card Background</label>
              <input
                type="color"
                value={d.cardBgColor || '#f8fafc'}
                onChange={(e) => onUpdate('cardBgColor', e.target.value)}
              />
            </div>
            <div>
              <label>Border Color</label>
              <input
                type="color"
                value={d.cardBorderColor || '#e2e8f0'}
                onChange={(e) => onUpdate('cardBorderColor', e.target.value)}
              />
            </div>
          </div>

          <div className="inspector-field-row">
            <div>
              <label>Title Color</label>
              <input
                type="color"
                value={d.titleColor || '#0f172a'}
                onChange={(e) => onUpdate('titleColor', e.target.value)}
              />
            </div>
            <div>
              <label>Text Color</label>
              <input
                type="color"
                value={d.textColor || '#64748b'}
                onChange={(e) => onUpdate('textColor', e.target.value)}
              />
            </div>
          </div>

          <label>Card Corner Radius ({d.borderRadius || 8}px)</label>
          <input
            type="range"
            min={0}
            max={20}
            value={d.borderRadius || 8}
            onChange={(e) => onUpdate('borderRadius', Number(e.target.value))}
          />
        </div>
      )

    case 'callout':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Callout Content</div>
          <label>Callout Title</label>
          <input
            type="text"
            value={d.title || ''}
            onChange={(e) => onUpdate('title', e.target.value)}
            placeholder="e.g. Growth Tip for Senders"
          />

          <label>Callout Message</label>
          <textarea
            rows={3}
            value={d.text || ''}
            onChange={(e) => onUpdate('text', e.target.value)}
            placeholder="Important message, alert or pro-tip..."
          />

          <label>Icon Emoji</label>
          <input
            type="text"
            value={d.iconEmoji || '💡'}
            onChange={(e) => onUpdate('iconEmoji', e.target.value)}
            placeholder="💡, ⚡, 🔔, ⚠️, ℹ️, 🎯"
          />

          <div className="inspector-section-label">Colors &amp; Border</div>
          <div className="inspector-field-row">
            <div>
              <label>Left Highlight Border</label>
              <input
                type="color"
                value={d.borderColor || '#3b82f6'}
                onChange={(e) => onUpdate('borderColor', e.target.value)}
              />
            </div>
            <div>
              <label>Background Color</label>
              <input
                type="color"
                value={d.bgColor || '#eff6ff'}
                onChange={(e) => onUpdate('bgColor', e.target.value)}
              />
            </div>
          </div>

          <div className="inspector-field-row">
            <div>
              <label>Title Color</label>
              <input
                type="color"
                value={d.titleColor || '#0f172a'}
                onChange={(e) => onUpdate('titleColor', e.target.value)}
              />
            </div>
            <div>
              <label>Text Color</label>
              <input
                type="color"
                value={d.textColor || '#334155'}
                onChange={(e) => onUpdate('textColor', e.target.value)}
              />
            </div>
          </div>

          <label>Corner Radius ({d.borderRadius || 6}px)</label>
          <input
            type="range"
            min={0}
            max={18}
            value={d.borderRadius || 6}
            onChange={(e) => onUpdate('borderRadius', Number(e.target.value))}
          />
        </div>
      )

    case 'divider':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Divider Line Properties</div>
          <label>Line Style</label>
          <select
            value={d.style || 'solid'}
            onChange={(e) => onUpdate('style', e.target.value)}
          >
            <option value="solid">Solid Line</option>
            <option value="dashed">Dashed Line</option>
            <option value="dotted">Dotted Line</option>
          </select>

          <label>Line Color</label>
          <input
            type="color"
            value={d.color || '#e2e8f0'}
            onChange={(e) => onUpdate('color', e.target.value)}
          />

          <label>Line Thickness ({d.thickness || 1}px)</label>
          <input
            type="range"
            min={1}
            max={8}
            value={d.thickness || 1}
            onChange={(e) => onUpdate('thickness', Number(e.target.value))}
          />

          <label>Line Width ({d.width || '100%'})</label>
          <select
            value={d.width || '100%'}
            onChange={(e) => onUpdate('width', e.target.value)}
          >
            <option value="100%">100% (Full Width)</option>
            <option value="80%">80% Width</option>
            <option value="60%">60% Width</option>
            <option value="40%">40% Width</option>
          </select>

          <label>Vertical Spacing ({d.spacing || 20}px)</label>
          <input
            type="range"
            min={8}
            max={60}
            value={d.spacing || 20}
            onChange={(e) => onUpdate('spacing', Number(e.target.value))}
          />
        </div>
      )

    case 'spacer':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Spacer Properties</div>
          <label>Height Gap ({d.height || 24}px)</label>
          <input
            type="range"
            min={8}
            max={100}
            value={d.height || 24}
            onChange={(e) => onUpdate('height', Number(e.target.value))}
          />

          <label>Background Color (Optional)</label>
          <input
            type="color"
            value={d.bgColor === 'transparent' ? '#ffffff' : d.bgColor || '#ffffff'}
            onChange={(e) => onUpdate('bgColor', e.target.value)}
          />
        </div>
      )

    case 'social':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Social Profile URLs</div>
          <label>X (Twitter) Profile URL</label>
          <input
            type="url"
            value={d.twitter || ''}
            onChange={(e) => onUpdate('twitter', e.target.value)}
            placeholder="https://x.com/username"
          />

          <label>LinkedIn Page URL</label>
          <input
            type="url"
            value={d.linkedin || ''}
            onChange={(e) => onUpdate('linkedin', e.target.value)}
            placeholder="https://linkedin.com/company/..."
          />

          <label>GitHub Organization URL</label>
          <input
            type="url"
            value={d.github || ''}
            onChange={(e) => onUpdate('github', e.target.value)}
            placeholder="https://github.com/..."
          />

          <label>Facebook URL</label>
          <input
            type="url"
            value={d.facebook || ''}
            onChange={(e) => onUpdate('facebook', e.target.value)}
            placeholder="https://facebook.com/..."
          />

          <label>Instagram URL</label>
          <input
            type="url"
            value={d.instagram || ''}
            onChange={(e) => onUpdate('instagram', e.target.value)}
            placeholder="https://instagram.com/..."
          />

          <label>YouTube Channel URL</label>
          <input
            type="url"
            value={d.youtube || ''}
            onChange={(e) => onUpdate('youtube', e.target.value)}
            placeholder="https://youtube.com/@channel"
          />

          <label>Website / Blog URL</label>
          <input
            type="url"
            value={d.website || ''}
            onChange={(e) => onUpdate('website', e.target.value)}
            placeholder="https://yourwebsite.com"
          />

          <div className="inspector-section-label">Styling &amp; Alignment</div>
          <label>Social Links Color</label>
          <input
            type="color"
            value={d.linkColor || '#1374f8'}
            onChange={(e) => onUpdate('linkColor', e.target.value)}
          />

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>
        </div>
      )

    case 'footer':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Compliance &amp; Company Info</div>
          <label>Company / Organization Name</label>
          <input
            type="text"
            value={d.companyName || ''}
            onChange={(e) => onUpdate('companyName', e.target.value)}
            placeholder="e.g. NanoMailer Inc."
          />

          <label>Physical Mailing Address (CAN-SPAM compliance)</label>
          <textarea
            rows={2}
            value={d.address || ''}
            onChange={(e) => onUpdate('address', e.target.value)}
            placeholder="100 Tech Blvd, Suite 400, San Francisco, CA"
          />

          <label>Unsubscribe Merge Text</label>
          <input
            type="text"
            value={d.unsubscribeText || ''}
            onChange={(e) => onUpdate('unsubscribeText', e.target.value)}
            placeholder="Unsubscribe: {{unsubscribe_link}}"
          />

          <label>Copyright Notice</label>
          <input
            type="text"
            value={d.copyright || ''}
            onChange={(e) => onUpdate('copyright', e.target.value)}
            placeholder="© 2026 NanoMailer. All rights reserved."
          />

          <div className="inspector-section-label">Colors &amp; Styling</div>
          <div className="inspector-field-row">
            <div>
              <label>Footer Text Color</label>
              <input
                type="color"
                value={d.color || '#94a3b8'}
                onChange={(e) => onUpdate('color', e.target.value)}
              />
            </div>
            <div>
              <label>Footer Background</label>
              <input
                type="color"
                value={d.bgColor || '#f8fafc'}
                onChange={(e) => onUpdate('bgColor', e.target.value)}
              />
            </div>
          </div>

          <label>Alignment</label>
          <div className="align-buttons-row">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                className={`align-btn ${d.align === pos ? 'active' : ''}`}
                onClick={() => onUpdate('align', pos)}
              >
                {pos === 'left' ? <AlignLeft size={14} /> : pos === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 cursor-pointer mt-1.5">
            <input
              type="checkbox"
              checked={d.borderTop !== false}
              onChange={(e) => onUpdate('borderTop', e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-[12.5px] font-semibold text-[#0f172a] dark:text-[#f8fafc]">
              Show Top Divider Border
            </span>
          </label>
        </div>
      )

    case 'html':
      return (
        <div className="inspector-group">
          <div className="inspector-section-label">Custom HTML Code</div>
          <label>HTML / Embed Snippet</label>
          <textarea
            rows={8}
            value={d.code || ''}
            onChange={(e) => onUpdate('code', e.target.value)}
            className="font-mono text-[12px]"
            placeholder="<div>Enter raw HTML code...</div>"
          />

          <div className="inspector-section-label">Container Styling</div>
          <label>Background Color</label>
          <input
            type="color"
            value={d.bgColor || '#ffffff'}
            onChange={(e) => onUpdate('bgColor', e.target.value)}
          />

          <label>Container Padding ({d.padding ?? 16}px)</label>
          <input
            type="range"
            min={0}
            max={40}
            value={d.padding ?? 16}
            onChange={(e) => onUpdate('padding', Number(e.target.value))}
          />
        </div>
      )

    default:
      return <p className="text-[13px] text-[#64748b] dark:text-[#94a3b8]">No editable options for this block.</p>
  }
}
