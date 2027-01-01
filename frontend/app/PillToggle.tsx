'use client'

interface Props<T extends string> {
  label: string
  options: readonly [{ value: T; text: string }, { value: T; text: string }]
  value: T
  onChange: (value: T) => void
  className?: string
}

// two choices with one orange pill that slides between them
export default function PillToggle<T extends string>({ label, options, value, onChange, className = '' }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={`grid w-fit grid-cols-2 rounded-full border border-white/15 bg-ink/80 p-1 ${className}`}>
      <span aria-hidden className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-orange transition-transform duration-300 ease-out motion-reduce:transition-none ${value === options[1].value ? 'translate-x-full' : ''}`} />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`relative cursor-pointer whitespace-nowrap rounded-full px-5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-orange ${value === o.value ? 'text-ink' : 'text-silver'}`}
        >
          {o.text}
        </button>
      ))}
    </div>
  )
}
