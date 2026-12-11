import { HUES_EXIT_LABEL, HUES_FLOWERS_URL } from '../lib/site'

export function HuesExitLink({ className }: { className?: string }) {
  return (
    <a className={className} href={HUES_FLOWERS_URL}>
      {HUES_EXIT_LABEL}
    </a>
  )
}
