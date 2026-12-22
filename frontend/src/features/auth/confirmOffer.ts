/**
 * Whoever has just signed up on this device is offered, on the first page, to
 * confirm the email. The others only see it where it is needed.
 */
const keyOf = (user: string) => `zovemse.confirmEmail.${user}`

export const offerToConfirm = (user: string) => localStorage.setItem(keyOf(user), 'ask')
export const isOfferedToConfirm = (user: string) => localStorage.getItem(keyOf(user)) !== null
export const stopOffering = (user: string) => localStorage.removeItem(keyOf(user))
