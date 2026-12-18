
import { useState } from 'react'
import { formatCardNumber, detectCardType } from './utils/cardUtils'
import { validateField } from './utils/validation'

const initialForm = {
  name: '',
  number: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
}

export default function App() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  function updateField(event) {
    const { name } = event.target
    let { value } = event.target

    // Format card number while typing.
    if (name === 'number') {
      value = formatCardNumber(value)
    }

    // Allow only digits in CVV.
    if (name === 'cvv') {
      const cardType = detectCardType(form.number)
      const maxLength = cardType === 'Amex' ? 4 : 3

      value = value.replace(/\D/g, '').slice(0, maxLength)
    }

    // Format expiry as MM/YY.
    if (name === 'expiry') {
      value = value.replace(/\D/g, '').slice(0, 4)

      if (value.length > 2) {
        value = `${value.slice(0, 2)}/${value.slice(2)}`
      }
    }

    const updatedForm = {
      ...form,
      [name]: value,
    }

    setForm(updatedForm)

    // Revalidate a field after the user has interacted with it.
    if (touched[name]) {
      setErrors((current) => ({
        ...current,
        [name]: validateField(name, value, updatedForm),
      }))
    }

    // Card type affects the CVV validation rule.
    if (name === 'number' && touched.cvv) {
      setErrors((current) => ({
        ...current,
        cvv: validateField('cvv', updatedForm.cvv, updatedForm),
      }))
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target

    setTouched((current) => ({
      ...current,
      [name]: true,
    }))

    setErrors((current) => ({
      ...current,
      [name]: validateField(name, value, form),
    }))
  }

  const requiredFields = ['name', 'number', 'expiry', 'cvv', 'amount']

  const isFormValid = requiredFields.every((field) => {
    return (
      form[field].trim() !== '' &&
      validateField(field, form[field], form) === ''
    )
  })

  const cardType = detectCardType(form.number)

  function handleSubmit(event) {
    event.preventDefault()

    if (!isFormValid) return

    // Payment processing will be added in the next step.
    console.log('Valid payment form:', {
      ...form,
      cardType,
    })
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="PayFlow home">
          <span className="brand-mark">P</span>
          <span>payflow</span>
        </a>

        <span className="secure-label">
          <span className="secure-dot" /> Secure checkout demo
        </span>
      </header>

      <section className="checkout-layout">
        <div className="intro">
          <p className="eyebrow">PAYMENT GATEWAY SIMULATOR</p>

          <h1>
            Checkout, made
            <br />
            <span>simple.</span>
          </h1>

          <p className="intro-copy">
            A safe demo environment to explore the payment experience.
            No real money moves.
          </p>

          <div className="trust-note">
            <span className="lock-icon">⌑</span>
            <span>
              <strong>Demo environment</strong>
              <br />
              Use test card details only. Never enter a real card.
            </span>
          </div>
        </div>

        <section className="payment-panel" aria-labelledby="payment-title">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">PAYMENT DETAILS</p>
              <h2 id="payment-title">Pay securely</h2>
            </div>

            <span className="step-pill">STEP 01 / 02</span>
          </div>

          <div className="card-preview" aria-label="Live card preview">
            <div className="card-topline">
              <span className="card-chip" />
              <span className="card-type">
                {cardType === 'Unknown' ? 'CARD' : cardType}
              </span>
            </div>

            <p className="preview-number">
              {form.number || '•••• •••• •••• ••••'}
            </p>

            <div className="preview-bottom">
              <div>
                <span className="preview-label">CARDHOLDER</span>
                <strong>{form.name || 'YOUR NAME'}</strong>
              </div>

              <div>
                <span className="preview-label">EXPIRES</span>
                <strong>{form.expiry || 'MM/YY'}</strong>
              </div>
            </div>
          </div>

          <form className="payment-form" onSubmit={handleSubmit}>
            <label>
              Cardholder name
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                onBlur={handleBlur}
                placeholder="Name on card"
                autoComplete="cc-name"
                aria-invalid={Boolean(touched.name && errors.name)}
                aria-describedby="name-error"
              />

              {touched.name && errors.name && (
                <span className="error-message" id="name-error">
                  {errors.name}
                </span>
              )}
            </label>

            <label>
              Card number
              <input
                name="number"
                value={form.number}
                onChange={updateField}
                onBlur={handleBlur}
                placeholder="0000 0000 0000 0000"
                inputMode="numeric"
                autoComplete="cc-number"
                aria-invalid={Boolean(touched.number && errors.number)}
                aria-describedby="number-error"
              />

              {touched.number && errors.number && (
                <span className="error-message" id="number-error">
                  {errors.number}
                </span>
              )}
            </label>

            <div className="field-row">
              <label>
                Expiry date
                <input
                  name="expiry"
                  value={form.expiry}
                  onChange={updateField}
                  onBlur={handleBlur}
                  placeholder="MM/YY"
                  autoComplete="cc-exp"
                  aria-invalid={Boolean(touched.expiry && errors.expiry)}
                  aria-describedby="expiry-error"
                />

                {touched.expiry && errors.expiry && (
                  <span className="error-message" id="expiry-error">
                    {errors.expiry}
                  </span>
                )}
              </label>

              <label>
                CVV
                <input
                  name="cvv"
                  value={form.cvv}
                  onChange={updateField}
                  onBlur={handleBlur}
                  placeholder="•••"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  aria-invalid={Boolean(touched.cvv && errors.cvv)}
                  aria-describedby="cvv-error"
                />

                {touched.cvv && errors.cvv && (
                  <span className="error-message" id="cvv-error">
                    {errors.cvv}
                  </span>
                )}
              </label>
            </div>

            <div className="field-row amount-row">
              <label>
                Amount
                <input
                  name="amount"
                  value={form.amount}
                  onChange={updateField}
                  onBlur={handleBlur}
                  placeholder="0.00"
                  inputMode="decimal"
                  aria-invalid={Boolean(touched.amount && errors.amount)}
                  aria-describedby="amount-error"
                />

                {touched.amount && errors.amount && (
                  <span className="error-message" id="amount-error">
                    {errors.amount}
                  </span>
                )}
              </label>

              <label>
                Currency
                <select
                  name="currency"
                  value={form.currency}
                  onChange={updateField}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </label>
            </div>

            <button
              className="pay-button"
              type="submit"
              disabled={!isFormValid}
            >
              Continue to payment <span>→</span>
            </button>

            <p className="form-footnote">
              Your card details are used only to demonstrate form validation.
            </p>
          </form>
        </section>
      </section>

      <footer>
        PAYFLOW DEMO <span>•</span> FRONTEND ASSIGNMENT
      </footer>
    </main>
  )
}
