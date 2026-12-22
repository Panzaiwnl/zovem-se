/** What a new password needs, in the order shown. The server checks the same, in common.go. */
const rules = {
  length: (password: string) => [...password].length >= 8,
  upper: (password: string) => /\p{Lu}/u.test(password),
  lower: (password: string) => /\p{Ll}/u.test(password),
  number: (password: string) => /\p{Nd}/u.test(password),
  symbol: (password: string) => /[\p{P}\p{S}]/u.test(password),
}

export type PasswordRule = keyof typeof rules

export const passwordRules = Object.keys(rules) as PasswordRule[]

/** What is still missing in a password being chosen. */
export const missingIn = (password: string) => passwordRules.filter((rule) => !rules[rule](password))
