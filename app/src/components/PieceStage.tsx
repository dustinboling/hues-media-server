import type { ReactNode } from 'react'

// Nadia §4.1 + Mina §4.8: photographs hang on the deep-2 stage with the gold
// keyline; paintings hang on the paper-0 mat. The failed state keeps a labelled
// escape to the original file.
export function PieceStage({
  painting,
  failed,
  fileHref,
  children,
}: {
  painting: boolean
  failed: boolean
  fileHref: string
  children: ReactNode
}) {
  const body = failed ? (
    <span className="stage-error">
      <span>This piece won't load.</span> <a href={fileHref}>Open the original file</a>
    </span>
  ) : (
    children
  )

  if (painting) {
    return (
      <figure className="art-stage" data-stage="art" data-testid="art-stage">
        {body}
      </figure>
    )
  }

  return (
    <figure className="photo-stage" data-stage="photo" data-testid="photo-stage">
      <span className="photo-keyline" data-testid="photo-keyline">
        {body}
      </span>
    </figure>
  )
}
