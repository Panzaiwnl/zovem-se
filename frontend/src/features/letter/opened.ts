const key = 'zovemse.letter'

/** The letter opens by itself once after each login. */
export const letterWasOpened = () => sessionStorage.getItem(key) !== null
export const markLetterOpened = () => sessionStorage.setItem(key, '1')
export const forgetLetter = () => sessionStorage.removeItem(key)
