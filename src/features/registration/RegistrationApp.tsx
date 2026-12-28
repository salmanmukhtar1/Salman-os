import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { CircleCheck, RotateCcw, ShieldCheck } from 'lucide-react'
import { Badge, Button, ConfirmDialog, Field, Input } from '../../components/ui'
import shared from '../app.module.css'
import styles from './RegistrationApp.module.css'
import type { RegistrationRecord, RegistrationValues } from './registrationStorage'
import {
  REGISTRATION_STORAGE_KEY,
  clearRegistrations,
  loadRegistrations,
  saveRegistration,
} from './registrationStorage'
import type { RegistrationErrors } from './validation'
import { normalize, validate } from './validation'

const emptyValues: RegistrationValues = { fullName: '', email: '', phone: '' }

// An unfinished form survives closing the window, which on mobile happens whenever
// the visitor switches application. Memory only: it is gone once the page closes.
const draft = { values: emptyValues }

const fields = [
  { name: 'fullName', label: 'Full name', type: 'text', autoComplete: 'name', hint: undefined },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', hint: undefined },
  {
    name: 'phone',
    label: 'Phone',
    type: 'tel',
    autoComplete: 'tel',
    hint: '7 to 15 digits. Include the country code if you like.',
  },
] as const

/** A second submit this soon after saving is an accidental double click. */
const DOUBLE_SUBMIT_MS = 1000

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

type Notice =
  | { type: 'saved'; record: RegistrationRecord }
  | { type: 'reset' }
  | { type: 'error'; text: string }

export function RegistrationApp() {
  const [initial] = useState(loadRegistrations)
  const [records, setRecords] = useState(initial.records)
  const [damaged, setDamaged] = useState(initial.damaged)
  const [values, setValues] = useState(draft.values)
  const [errors, setErrors] = useState<RegistrationErrors>({})
  const [notice, setNotice] = useState<Notice | null>(null)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const noticeBox = useRef<HTMLDivElement>(null)

  // Keeps the list truthful when another tab saves or deletes registrations
  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key !== REGISTRATION_STORAGE_KEY && event.key !== null) return
      const loaded = loadRegistrations()
      setRecords(loaded.records)
      setDamaged(loaded.damaged)
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  useEffect(() => {
    draft.values = values
  }, [values])

  const nothingToReset =
    records.length === 0 && !damaged && Object.values(values).every((value) => value === '')

  const showErrors = (next: RegistrationErrors) => {
    setErrors(next)
    const first = fields.find((field) => next[field.name])
    form.current!.querySelector<HTMLInputElement>(`[name="${first?.name}"]`)?.focus()
  }

  const change = (name: keyof RegistrationValues, value: string) => {
    const next = { ...values, [name]: value }
    setValues(next)
    setNotice(null)
    // A field already marked invalid is checked again as it is corrected
    if (errors[name]) setErrors({ ...errors, [name]: validate(normalize(next))[name] })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (
      notice?.type === 'saved' &&
      Date.now() - Date.parse(notice.record.createdAt) < DOUBLE_SUBMIT_MS
    ) {
      return
    }
    setNotice(null)
    const normalized = normalize(values)
    const found = validate(normalized)
    if (Object.keys(found).length > 0) {
      showErrors(found)
      return
    }
    const result = saveRegistration(normalized)
    if (result.status === 'duplicate') {
      showErrors({ email: 'This email address is already registered in this browser.' })
    } else if (result.status === 'failed') {
      setNotice({
        type: 'error',
        text: 'Not saved. This browser is blocking local storage, or it is full.',
      })
    } else {
      setRecords(result.records)
      setDamaged(false)
      setValues(emptyValues)
      setErrors({})
      setNotice({ type: 'saved', record: result.record })
    }
  }

  const reset = () => {
    if (!clearRegistrations()) {
      setNotice({ type: 'error', text: 'Not reset. This browser is blocking local storage.' })
      return
    }
    setRecords([])
    setDamaged(false)
    setValues(emptyValues)
    setErrors({})
    setNotice({ type: 'reset' })
  }

  return (
    <div className={shared.app}>
      <div className={shared.stack}>
        <h3>Student registration</h3>
        <p className={styles.privacy}>
          <ShieldCheck size={20} aria-hidden="true" />
          <span>
            Your details are stored only in this browser, on this device. They are not sent to a
            server, an institution or anyone else. They are not encrypted, so anyone who uses this
            browser can read them.
          </span>
        </p>
      </div>

      {damaged && (
        <p role="alert">
          <Badge status="warning">Saved data damaged</Badge> Some registrations saved earlier could
          not be read and are not shown. Your next registration replaces the damaged data.
        </p>
      )}

      {/* Validation messages are our own, so the browser's are turned off */}
      <form ref={form} className={styles.form} noValidate onSubmit={submit}>
        {fields.map(({ name, label, type, autoComplete, hint }) => (
          <Field key={name} label={label} hint={hint} error={errors[name]} required>
            {(control) => (
              <Input
                {...control}
                name={name}
                type={type}
                autoComplete={autoComplete}
                value={values[name]}
                onChange={(event) => change(name, event.target.value)}
              />
            )}
          </Field>
        ))}
        {/* Beside the buttons, so the result is seen where the visitor just clicked */}
        <div
          ref={noticeBox}
          role="status"
          tabIndex={-1}
          className={styles.notice}
          data-type={notice?.type}
        >
          {notice?.type === 'saved' && (
            <>
              <CircleCheck size={20} aria-hidden="true" />
              <span>Registration saved in this browser for {notice.record.fullName}.</span>
            </>
          )}
          {notice?.type === 'reset' && 'The form and all saved registrations were deleted.'}
          {notice?.type === 'error' && (
            <>
              <Badge status="error">Error</Badge>
              <span>{notice.text}</span>
            </>
          )}
        </div>
        <div className={shared.actions}>
          <Button type="submit" variant="primary">
            Save registration
          </Button>
          <Button
            variant="danger"
            disabled={nothingToReset}
            onClick={() => setConfirmingReset(true)}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Reset
          </Button>
        </div>
      </form>

      {records.length > 0 && (
        <section className={shared.stack} aria-labelledby="saved-registrations">
          <h4 id="saved-registrations">Saved in this browser ({records.length})</h4>
          <ul className={styles.records}>
            {records.map((record) => (
              <li key={record.id}>
                <strong>{record.fullName}</strong>
                <span>{record.email}</span>
                <span>{record.phone}</span>
                <time dateTime={record.createdAt}>
                  {dateFormat.format(new Date(record.createdAt))}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}

      {confirmingReset && (
        <ConfirmDialog
          title="Delete all registrations?"
          description="This clears the form and permanently deletes every registration saved in this browser."
          confirmLabel="Delete"
          onConfirm={reset}
          onClose={() => {
            setConfirmingReset(false)
            // The Reset button is now disabled, so it cannot take focus back
            if (notice?.type === 'reset') noticeBox.current!.focus()
          }}
        />
      )}
    </div>
  )
}
