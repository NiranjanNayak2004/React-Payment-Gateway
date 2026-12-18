
export function detectCardType(cardNumber) {
  const number = cardNumber.replace(/\D/g, '')

  if (/^4/.test(number)) return 'Visa'
  if (/^5[1-5]/.test(number) || /^2(2[2-9]|[3-6]\d|7[01]|720)/.test(number)) {
    return 'Mastercard'
  }
  if (/^3[47]/.test(number)) return 'Amex'

  return 'Unknown'
}

export function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '')
  const type = detectCardType(digits)
  const maxLength = type === 'Amex' ? 15 : 16

  const limited = digits.slice(0, maxLength)

  if (type === 'Amex') {
    return limited.replace(/(\d{4})(\d{0,6})(\d{0,5})/, (_, a, b, c) =>
      [a, b, c].filter(Boolean).join(' ')
    )
  }

  return limited.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

export function isValidCardNumber(cardNumber) {
  const digits = cardNumber.replace(/\D/g, '')
  const type = detectCardType(digits)

  const validLength =
    type === 'Amex' ? digits.length === 15 :
    type === 'Visa' || type === 'Mastercard' ? digits.length === 16 :
    false

  if (!validLength) return false

  let sum = 0
  let doubleDigit = false

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i])

    if (doubleDigit) {
      digit *= 2
      if (digit > 9) digit -= 9
    }

    sum += digit
    doubleDigit = !doubleDigit
  }

  return sum % 10 === 0
}
