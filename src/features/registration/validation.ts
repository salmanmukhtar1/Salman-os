import type { RegistrationValues } from './registrationStorage'

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>

export function normalize(values: RegistrationValues): RegistrationValues {
  return {
    fullName: values.fullName.trim().replace(/\s+/g, ' '),
    email: values.email.trim(),
    phone: values.phone.trim(),
  }
}

/** Expects normalized values. Returns a message for each invalid field. */
export function validate({ fullName, email, phone }: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {}

  if (!fullName) errors.fullName = 'Enter your full name.'
  else if (fullName.length < 2 || !/\p{L}/u.test(fullName))
    errors.fullName = 'Enter a name with at least 2 characters, including a letter.'
  else if (fullName.length > 100) errors.fullName = 'Use 100 characters or fewer.'

  if (!email) errors.email = 'Enter your email address.'
  else if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email))
    errors.email = 'Enter an email address in the format name@example.com.'

  const digits = phone.replace(/\D/g, '').length
  if (!phone) errors.phone = 'Enter your phone number.'
  else if (!/^\+?[\d\s().-]+$/.test(phone))
    errors.phone = 'Use digits, spaces, brackets, dots and hyphens, with an optional + at the start.'
  else if (digits < 7 || digits > 15) errors.phone = 'Enter a phone number with 7 to 15 digits.'

  return errors
}
