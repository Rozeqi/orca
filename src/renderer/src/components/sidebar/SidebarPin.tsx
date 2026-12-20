import { useSyncExternalStore } from 'react'
import { Pin, PinOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'
import { chatPins, projectPins } from './sidebar-pins'

type Props = { project: string; chat?: never } | { chat: string; project?: never }

function usePin(props: Props) {
  const id = props.project ?? props.chat
  const pins = props.project !== undefined ? projectPins : chatPins
  const readPin = () => pins.getSnapshot().has(id)
  const pinned = useSyncExternalStore(pins.subscribe, readPin, readPin)
  return { pinned, toggle: () => pins.set(id, !pinned) }
}

export function SidebarPinMark(props: Props) {
  const { pinned } = usePin(props)
  return pinned ? (
    <Pin className="size-3 shrink-0 fill-current text-muted-foreground" aria-hidden="true" />
  ) : null
}

export function SidebarPinButton(props: Props & { disabled?: boolean }) {
  const { pinned, toggle } = usePin(props)
  const t = useTranslate()
  const label =
    props.project !== undefined
      ? pinned
        ? t('sidebarPins.unpinProject', 'Unpin project')
        : t('sidebarPins.pinProject', 'Pin project')
      : pinned
        ? t('sidebarPins.unpinChat', 'Unpin chat')
        : t('sidebarPins.pinChat', 'Pin chat')
  const Icon = pinned ? PinOff : Pin
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon-xs"
          variant="ghost-muted-inset"
          disabled={props.disabled}
          aria-label={label}
          onClick={toggle}
        >
          <Icon className="size-3.5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={4}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
