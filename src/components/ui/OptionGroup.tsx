import type { ReactNode } from 'react'
import { useId } from 'react'
import styles from './OptionGroup.module.css'

export interface Option<Value extends string> {
  value: Value
  label: string
  description: string
  /** Optional visual sample, such as a colour swatch. */
  sample?: ReactNode
}

interface OptionGroupProps<Value extends string> {
  legend: string
  description: string
  options: readonly Option<Value>[]
  value: Value
  onChange: (value: Value) => void
}

/** A set of native radio buttons presented as selectable cards. */
export function OptionGroup<Value extends string>({
  legend,
  description,
  options,
  value,
  onChange,
}: OptionGroupProps<Value>) {
  const id = useId()
  return (
    <fieldset className={styles.group} aria-describedby={`${id}-description`}>
      <legend className={styles.legend}>{legend}</legend>
      <p id={`${id}-description`} className={styles.description}>
        {description}
      </p>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={option.value === value}
              aria-labelledby={`${id}-${option.value}-label`}
              aria-describedby={`${id}-${option.value}-description`}
              onChange={() => onChange(option.value)}
            />
            <span>
              <span id={`${id}-${option.value}-label`} className={styles.label}>
                {option.sample}
                {option.label}
              </span>
              <span id={`${id}-${option.value}-description`} className={styles.description}>
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
