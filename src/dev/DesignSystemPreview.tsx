import type { ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import {
  Badge,
  Button,
  Divider,
  EmptyState,
  Field,
  IconButton,
  Input,
  LinkButton,
  Loading,
  Surface,
  Textarea,
} from '../components/ui'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { SettingsPreferences } from '../store/slices/settingsSlice'
import { preferenceOptions, setPreferences } from '../store/slices/settingsSlice'
import styles from './DesignSystemPreview.module.css'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Surface as="section" className={styles.section}>
      <h2>{title}</h2>
      {children}
    </Surface>
  )
}

function PreferenceRow({ name, label }: { name: keyof SettingsPreferences; label: string }) {
  const current = useAppSelector((state) => state.settings.preferences[name])
  const dispatch = useAppDispatch()
  return (
    <div className={styles.row} role="group" aria-label={label}>
      <span>{label}</span>
      {preferenceOptions[name].map((value) => (
        <Button
          key={value}
          variant={value === current ? 'primary' : 'secondary'}
          aria-pressed={value === current}
          onClick={() => dispatch(setPreferences({ [name]: value }))}
        >
          {value}
        </Button>
      ))}
    </div>
  )
}

export function DesignSystemPreview() {
  return (
    <main className={styles.page}>
      <h1>Design system</h1>
      <Section title="Preferences">
        <PreferenceRow name="theme" label="Theme" />
        <PreferenceRow name="motionPreference" label="Motion" />
        <PreferenceRow name="contrastPreference" label="Contrast" />
      </Section>
      <Section title="Typography">
        <h3>Heading three</h3>
        <p>Primary interface text.</p>
        <p className={styles.secondary}>Secondary interface text.</p>
        <p>
          Technical text: <code>npm run build</code>
        </p>
      </Section>
      <Section title="Buttons">
        <div className={styles.row}>
          <Button variant="primary">Primary</Button>
          <Button>Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Saving</Button>
          <IconButton icon={Search} label="Search" />
          <IconButton icon={X} label="Close" variant="secondary" />
          <LinkButton to="/">Link button</LinkButton>
        </div>
      </Section>
      <Section title="Form controls">
        <Field label="Name" hint="As it should be displayed." required>
          {(control) => <Input {...control} autoComplete="off" />}
        </Field>
        <Field label="Email" error="Enter a valid email address.">
          {(control) => <Input {...control} type="email" defaultValue="invalid" />}
        </Field>
        <Field label="Message">
          {(control) => <Textarea {...control} placeholder="Write a message" />}
        </Field>
        <Field label="Unavailable">
          {(control) => <Input {...control} disabled defaultValue="Disabled input" />}
        </Field>
      </Section>
      <Section title="Status">
        <div className={styles.row}>
          <Badge>Neutral</Badge>
          <Badge status="info">Info</Badge>
          <Badge status="success">Success</Badge>
          <Badge status="warning">Warning</Badge>
          <Badge status="error">Error</Badge>
        </div>
        <Divider />
        <Loading />
        <Surface level="elevated">
          <EmptyState
            title="Nothing here yet"
            description="Items appear here once they are added."
            action={<Button>Add item</Button>}
          />
        </Surface>
      </Section>
    </main>
  )
}
