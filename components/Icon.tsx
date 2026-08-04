type IconProps = {
  name: string
  className?: string
  fill?: boolean
  size?: number | string
  style?: React.CSSProperties
}

export default function Icon({
  name,
  className,
  fill = false,
  size,
  style,
}: IconProps) {
  const mergedStyle: React.CSSProperties = {
    ...style,
    ...(size ? {fontSize: typeof size === 'number' ? `${size}px` : size} : {}),
    fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
  }
  return (
    <span
      className={`material-symbols-outlined ${className ?? ''}`}
      style={mergedStyle}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}
