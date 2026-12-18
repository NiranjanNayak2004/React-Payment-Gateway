
import { detectCardType, isValidCardNumber } from './cardUtils'

export function validateField(name, value, form) {
  switch (name) {
    case 'name':
      if (!value.trim()) return 'Cardholder name is required'
      if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) {
        return 'Enter a valid name'
      }
      return ''

    case 'number':
      if (!value.trim()) return 'Card number is required'
      if (!isValidCardNumber(value)) return 'Enter a valid card number'
      return ''

    case 'expiry': {
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
        return 'Enter expiry as MM/YY'
      }

      const [month, year] = value.split('/').map(Number)
      const now = new Date()
      const currentYear = now.getFullYear() % 100
      const currentMonth = now.getMonth() + 1

      if (
        year < currentYear ||
        (year === currentYear && month < currentMonth)
      ) {
        return 'Card has expired'
      }

      return ''
    }

    case 'cvv': {
      const cardType = detectCardType(form.number)
      const expectedLength = cardType === 'Amex' ? 4 : 3

      if (!new RegExp(`^\\d{${expectedLength}}$`).test(value)) {
        return `CVV must contain ${expectedLength} digits`
      }

      return ''
    }

    case 'amount':
      if (!value || Number(value) <= 0) return 'Enter a valid amount'
      if (!/^\d+(\.\d{1,2})?$/.test(value)) {
        return 'Maximum two decimal places allowed'
      }
      return ''

    default:
      return ''
  }
}
