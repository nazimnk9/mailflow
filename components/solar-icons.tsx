'use client'

import type { CSSProperties } from 'react'
import { Icon, addCollection } from '@iconify/react'
import solarData from '@/lib/solar-icons-data.json'

addCollection(solarData as any)

export interface SolarIconProps {
  size?: number | string
  color?: string
  fill?: string
  strokeWidth?: number | string
  className?: string
  style?: CSSProperties
  'aria-hidden'?: boolean | 'true' | 'false'
  'aria-label'?: string
  title?: string
}

function createSolarIcon(name: string) {
  return function SolarIcon({
    size = 18,
    color,
    fill,
    className,
    style,
    'aria-hidden': ariaHidden,
    'aria-label': ariaLabel,
  }: SolarIconProps) {
    return (
      <Icon
        icon={`solar:${name}`}
        width={size}
        height={size}
        color={color ?? fill}
        className={className}
        style={{ flexShrink: 0, ...style }}
        aria-hidden={ariaHidden}
        aria-label={ariaLabel}
      />
    )
  }
}

export const Activity = createSolarIcon('pulse-2-linear')
export const AlertCircle = createSolarIcon('danger-circle-linear')
export const AlertOctagon = createSolarIcon('danger-triangle-linear')
export const AlertTriangle = createSolarIcon('danger-triangle-linear')
export const AlignCenter = createSolarIcon('align-horizontal-center-linear')
export const AlignJustify = createSolarIcon('hamburger-menu-linear')
export const AlignLeft = createSolarIcon('align-left-linear')
export const AlignRight = createSolarIcon('align-right-linear')
export const ArrowDown = createSolarIcon('arrow-down-linear')
export const ArrowDownRight = createSolarIcon('arrow-right-down-linear')
export const ArrowDownToLine = createSolarIcon('download-minimalistic-linear')
export const ArrowLeft = createSolarIcon('arrow-left-linear')
export const ArrowRight = createSolarIcon('arrow-right-linear')
export const ArrowUp = createSolarIcon('arrow-up-linear')
export const ArrowUpRight = createSolarIcon('arrow-right-up-linear')
export const BarChart3 = createSolarIcon('chart-2-linear')
export const Bell = createSolarIcon('bell-linear')
export const Blocks = createSolarIcon('widget-plus-linear')
export const Bold = createSolarIcon('text-bold-linear')
export const Braces = createSolarIcon('code-linear')
export const Briefcase = createSolarIcon('case-linear')
export const Building2 = createSolarIcon('buildings-2-linear')
export const Calendar = createSolarIcon('calendar-linear')
export const CalendarDays = createSolarIcon('calendar-date-linear')
export const Camera = createSolarIcon('camera-linear')
export const ChartNoAxesCombined = createSolarIcon('chart-linear')
export const Check = createSolarIcon('unread-linear')
export const CheckCheck = createSolarIcon('check-read-linear')
export const CheckCircle = createSolarIcon('check-circle-linear')
export const CheckCircle2 = createSolarIcon('check-circle-linear')
export const ChevronDown = createSolarIcon('alt-arrow-down-linear')
export const ChevronLeft = createSolarIcon('alt-arrow-left-linear')
export const ChevronRight = createSolarIcon('alt-arrow-right-linear')
export const ChevronUp = createSolarIcon('alt-arrow-up-linear')
export const CircleCheck = createSolarIcon('check-circle-linear')
export const CircleHelp = createSolarIcon('question-circle-linear')
export const Clock = createSolarIcon('clock-circle-linear')
export const Clock3 = createSolarIcon('clock-circle-linear')
export const Code = createSolarIcon('code-linear')
export function Code2({
  size = 18,
  color,
  fill,
  strokeWidth = 2,
  className,
  style,
  'aria-hidden': ariaHidden,
  'aria-label': ariaLabel,
}: SolarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? fill ?? 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ flexShrink: 0, ...style }}
      aria-hidden={ariaHidden}
      aria-label={ariaLabel}
    >
      <polyline points="8 7 3 12 8 17" />
      <polyline points="16 7 21 12 16 17" />
      <line x1="13.5" y1="5" x2="10.5" y2="19" />
    </svg>
  )
}
export const Columns2 = createSolarIcon('slider-vertical-linear')
export const Columns3 = createSolarIcon('slider-vertical-minimalistic-linear')
export const ContactRound = createSolarIcon('user-id-linear')
export const Copy = createSolarIcon('copy-linear')
export const CreditCard = createSolarIcon('card-linear')
export const DollarSign = createSolarIcon('dollar-linear')
export const Download = createSolarIcon('download-linear')
export const Edit3 = createSolarIcon('pen-new-square-linear')
export const ExternalLink = createSolarIcon('square-top-down-linear')
export const Eye = createSolarIcon('eye-linear')
export const EyeOff = createSolarIcon('eye-closed-linear')
export const File = createSolarIcon('file-linear')
export const FileArchive = createSolarIcon('file-zip-linear')
export const FileCheck = createSolarIcon('file-check-linear')
export const FileCode = createSolarIcon('code-2-linear')
export const FileImage = createSolarIcon('gallery-linear')
export const FileSpreadsheet = createSolarIcon('document-text-linear')
export const FileText = createSolarIcon('document-text-linear')
export const Filter = createSolarIcon('filter-linear')
export const Globe = createSolarIcon('global-linear')
export const Globe2 = createSolarIcon('globe-linear')
export const GripVertical = createSolarIcon('reorder-linear')
export const HardDrive = createSolarIcon('server-2-linear')
export const Heading1 = createSolarIcon('text-field-linear')
export const Heading2 = createSolarIcon('text-field-linear')
export const Heading3 = createSolarIcon('text-field-linear')
export const HelpCircle = createSolarIcon('question-circle-linear')
export const Highlighter = createSolarIcon('highlighter-linear')
export const History = createSolarIcon('history-linear')
export const Image = createSolarIcon('gallery-linear')
export const Inbox = createSolarIcon('inbox-linear')
export const Info = createSolarIcon('info-circle-linear')
export const Italic = createSolarIcon('text-italic-linear')
export const Kanban = createSolarIcon('widget-5-linear')
export const Key = createSolarIcon('key-linear')
export const Laptop = createSolarIcon('laptop-linear')
export const Layers = createSolarIcon('layers-linear')
export const Layers3 = createSolarIcon('layers-minimalistic-linear')
export const LayoutDashboard = createSolarIcon('widget-linear')
export const LayoutGrid = createSolarIcon('widget-2-linear')
export const LayoutTemplate = createSolarIcon('window-frame-linear')
export const LifeBuoy = createSolarIcon('help-linear')
export const Link = createSolarIcon('link-linear')
export const Link2 = createSolarIcon('link-minimalistic-2-linear')
export const List = createSolarIcon('list-linear')
export const ListFilter = createSolarIcon('tuning-2-linear')
export const ListOrdered = createSolarIcon('list-linear')
export const Loader2 = createSolarIcon('refresh-circle-linear')
export const LoaderCircle = createSolarIcon('refresh-circle-linear')
export const Lock = createSolarIcon('lock-linear')
export const LockKeyhole = createSolarIcon('lock-keyhole-linear')
export const LogIn = createSolarIcon('login-2-linear')
export const LogOut = createSolarIcon('logout-2-linear')
export const Mail = createSolarIcon('letter-linear')
export const MailCheck = createSolarIcon('letter-opened-linear')
export const Maximize2 = createSolarIcon('maximize-square-linear')
export const Menu = createSolarIcon('hamburger-menu-linear')
export const MessageSquare = createSolarIcon('chat-round-dots-linear')
export const Minimize2 = createSolarIcon('minimize-square-linear')
export const Minus = createSolarIcon('minus-circle-linear')
export const Monitor = createSolarIcon('monitor-linear')
export const Moon = createSolarIcon('moon-linear')
export const MoreHorizontal = createSolarIcon('menu-dots-linear')
export const MousePointerClick = createSolarIcon('cursor-linear')
export const Package = createSolarIcon('box-linear')
export const Palette = createSolarIcon('pallete-2-linear')
export const PanelLeftClose = createSolarIcon('sidebar-code-linear')
export const PanelLeftOpen = createSolarIcon('sidebar-code-linear')
export const Paperclip = createSolarIcon('paperclip-linear')
export const Pause = createSolarIcon('pause-linear')
export const Pencil = createSolarIcon('pen-linear')
export const Phone = createSolarIcon('phone-linear')
export const Play = createSolarIcon('play-linear')
export const Plus = createSolarIcon('add-circle-linear')
export const Quote = createSolarIcon('chat-square-like-linear')
export const Radio = createSolarIcon('record-circle-linear')
export const Redo2 = createSolarIcon('forward-linear')
export const RefreshCw = createSolarIcon('refresh-linear')
export const RotateCcw = createSolarIcon('restart-linear')
export const RotateCw = createSolarIcon('refresh-linear')
export const Route = createSolarIcon('routing-2-linear')
export const Search = createSolarIcon('magnifier-linear')
export const Send = createSolarIcon('plain-linear')
export const Server = createSolarIcon('server-linear')
export const Settings = createSolarIcon('settings-linear')
export const Settings2 = createSolarIcon('tuning-linear')
export const Share2 = createSolarIcon('share-linear')
export const Shield = createSolarIcon('shield-linear')
export const ShieldAlert = createSolarIcon('shield-warning-linear')
export const ShieldBan = createSolarIcon('shield-cross-linear')
export const ShieldCheck = createSolarIcon('shield-check-linear')
export const Sliders = createSolarIcon('tuning-3-linear')
export const Smartphone = createSolarIcon('smartphone-linear')
export const Space = createSolarIcon('text-field-linear')
export const Sparkles = createSolarIcon('stars-linear')
export const Split = createSolarIcon('branching-paths-up-linear')
export const Star = createSolarIcon('star-linear')
export const Strikethrough = createSolarIcon('text-cross-linear')
export const Sun = createSolarIcon('sun-linear')
export const Tag = createSolarIcon('tag-linear')
export const Terminal = createSolarIcon('programming-linear')
export const ThumbsUp = createSolarIcon('like-linear')
export const Trash2 = createSolarIcon('trash-bin-trash-linear')
export const TrendingUp = createSolarIcon('graph-up-linear')
export const Type = createSolarIcon('text-field-linear')
export const Underline = createSolarIcon('text-underline-linear')
export const Undo2 = createSolarIcon('undo-left-linear')
export const Upload = createSolarIcon('upload-linear')
export const UploadCloud = createSolarIcon('cloud-upload-linear')
export const User = createSolarIcon('user-linear')
export const UserCheck = createSolarIcon('user-check-linear')
export const UserCircle2 = createSolarIcon('user-circle-linear')
export const UserMinus = createSolarIcon('user-minus-linear')
export const UserPlus = createSolarIcon('user-plus-linear')
export const UserX = createSolarIcon('user-cross-linear')
export const Users = createSolarIcon('users-group-rounded-linear')
export const Video = createSolarIcon('videocamera-linear')
export const Wand2 = createSolarIcon('magic-wand-3-linear')
export const Webhook = createSolarIcon('link-circle-linear')
export const Workflow = createSolarIcon('tuning-square-2-linear')
export const X = createSolarIcon('close-circle-linear')
export const XCircle = createSolarIcon('close-circle-linear')
export const Zap = createSolarIcon('bolt-linear')
export const ZoomIn = createSolarIcon('magnifier-zoom-in-linear')
export const ZoomOut = createSolarIcon('magnifier-zoom-out-linear')
