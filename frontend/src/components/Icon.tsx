const files = import.meta.glob<string>('../assets/icons/*.webp', { query: '?url', import: 'default', eager: true })

/** The drawings of the app, by file name. The ones of the path are named after what each deck is about. */
const icons = Object.fromEntries(Object.entries(files).map(([file, url]) => [file.split('/').at(-1)!.replace('.webp', ''), url]))

export const hasIcon = (name: string) => name in icons

/** A drawing that goes with a text, so screen readers skip it. The size is in rem. */
export function Icon({ name, size = 1.75, className }: { name: string; size?: number; className?: string }) {
  return (
    <img
      src={icons[name]}
      alt=""
      className={className}
      style={{ flex: 'none', width: `${size}rem`, height: `${size}rem`, verticalAlign: 'middle' }}
    />
  )
}
