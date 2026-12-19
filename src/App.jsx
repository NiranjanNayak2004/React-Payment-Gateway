import { useState } from 'react'
import { formatCardNumber, detectCardType } from './utils/cardUtils'
import { validateField } from './utils/validation'
import { usePaymentStore } from './store/paymentStore'

const initialForm = {
  name: '',
  number: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
}

function formatMoney(amount, currency) {
  const symbols = { INR: '₹', USD: '$' }
  return `${symbols[currency] || ''}${Number(amount).toFixed(2)}`
}

export default function App() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const status = usePaymentStore((state) => state.status)
  const attempt = usePaymentStore((state) => state.attempt)
  const transactionId = usePaymentStore((state) => state.transactionId)
  const errorMessage = usePaymentStore((state) => state.errorMessage)
  const currentTransaction = usePaymentStore((state) => state.currentTransaction)
  const history = usePaymentStore((state) => state.history)
  const selectedTransaction = usePaymentStore((state) => state.selectedTransaction)
  const startPayment = usePaymentStore((state) => state.startPayment)
  const retryPayment = usePaymentStore((state) => state.retryPayment)
  const resetPayment = usePaymentStore((state) => state.resetPayment)
  const selectTransaction = usePaymentStore((state) => state.selectTransaction)

  const isProcessing = status === 'processing'

  function updateField(event) {
    const { name } = event.target
    let { value } = event.target

    if (name === 'number') value = formatCardNumber(value)

    if (name === 'cvv') {
      const cardType = detectCardType(form.number)
      const maxLength = cardType === 'Amex' ? 4 : 3
      value = value.replace(/\D/g, '').slice(0, maxLength)
    }

    if (name === 'expiry') {
      value = value.replace(/\D/g, '').slice(0, 4)
      if (value.length > 2) value = `${value.slice(0, 2)}/${value.slice(2)}`
    }

    const updatedForm = { ...form, [name]: value }
    setForm(updatedForm)

    if (touched[name]) {
      setErrors((current) => ({
        ...current,
        [name]: validateField(name, value, updatedForm),
      }))
    }

    if (name === 'number' && touched.cvv) {
      setErrors((current) => ({
        ...current,
        cvv: validateField('cvv', updatedForm.cvv, updatedForm),
      }))
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
    setErrors((current) => ({
      ...current,
      [name]: validateField(name, value, form),
    }))
  }

  const requiredFields = ['name', 'number', 'expiry', 'cvv', 'amount']
  const isFormValid = requiredFields.every((field) =>
    form[field].trim() !== '' &&
    validateField(field, form[field], form) === ''
  )
  const cardType = detectCardType(form.number)

  function handleSubmit(event) {
    event.preventDefault()
    if (!isFormValid || isProcessing) return
    setShowPaymentModal(true)
    startPayment({ ...form, cardType })
  }

  function handleNewPayment() {
    setShowPaymentModal(false)
    resetPayment()
    setForm(initialForm)
    setErrors({})
    setTouched({})
  }

  const statusCopy = {
    processing: 'Your payment is being securely processed. Please wait.',
    success: 'Your payment was completed successfully.',
    failed: errorMessage || 'Your payment could not be completed.',
    timeout: errorMessage || 'The payment request took too long.',
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Smooth Pay home">
          <img src="/smooth-pay-logo.svg" alt="Smooth Pay" />
        </a>
      </header>

      <section className="checkout-layout">
        <div className="intro">
          <p className="eyebrow">PAYMENT GATEWAY SIMULATOR</p>
          <h1>Checkout, made<br /><span>simple.</span></h1>
          <p className="intro-copy">
            A safe demo environment to explore the payment experience.
            No real money moves.
          </p>
          <div className="trust-note">
            <span className="lock-icon">⌑</span>
            <span>
              <strong>Demo environment</strong><br />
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
              <span className={`card-brand-mark brand-${cardType.toLowerCase()}`} aria-label={cardType === 'Unknown' ? 'Card type not detected' : `${cardType} card detected`}>
                {cardType === 'Unknown' ? 'CARD' : cardType === 'Mastercard' ? 'mastercard' : cardType === 'Amex' ? 'AMEX' : 'VISA'}
              </span>
            </div>
            <p className="preview-number">{form.number || '•••• •••• •••• ••••'}</p>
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
              <input name="name" value={form.name} onChange={updateField} onBlur={handleBlur}
                placeholder="Name on card" autoComplete="cc-name" disabled={isProcessing}
                aria-invalid={Boolean(touched.name && errors.name)} aria-describedby="name-error" />
              {touched.name && errors.name && <span className="error-message" id="name-error">{errors.name}</span>}
            </label>

            <label>
              Card number
              <input name="number" value={form.number} onChange={updateField} onBlur={handleBlur}
                placeholder="0000 0000 0000 0000" inputMode="numeric" autoComplete="cc-number"
                disabled={isProcessing} aria-invalid={Boolean(touched.number && errors.number)}
                aria-describedby="number-error" />
              {touched.number && errors.number && <span className="error-message" id="number-error">{errors.number}</span>}
            </label>

            <div className="field-row">
              <label>
                Expiry date
                <input name="expiry" value={form.expiry} onChange={updateField} onBlur={handleBlur}
                  placeholder="MM/YY" autoComplete="cc-exp" disabled={isProcessing}
                  aria-invalid={Boolean(touched.expiry && errors.expiry)} aria-describedby="expiry-error" />
                {touched.expiry && errors.expiry && <span className="error-message" id="expiry-error">{errors.expiry}</span>}
              </label>
              <label>
                CVV
                <input name="cvv" value={form.cvv} onChange={updateField} onBlur={handleBlur}
                  placeholder="•••" inputMode="numeric" autoComplete="cc-csc" disabled={isProcessing}
                  aria-invalid={Boolean(touched.cvv && errors.cvv)} aria-describedby="cvv-error" />
                {touched.cvv && errors.cvv && <span className="error-message" id="cvv-error">{errors.cvv}</span>}
              </label>
            </div>

            <div className="field-row amount-row">
              <label>
                Amount
                <input name="amount" value={form.amount} onChange={updateField} onBlur={handleBlur}
                  placeholder="0.00" inputMode="decimal" disabled={isProcessing}
                  aria-invalid={Boolean(touched.amount && errors.amount)} aria-describedby="amount-error" />
                {touched.amount && errors.amount && <span className="error-message" id="amount-error">{errors.amount}</span>}
              </label>
              <label>
                Currency
                <select name="currency" value={form.currency} onChange={updateField} disabled={isProcessing}>
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </label>
            </div>

            <button className="pay-button" type="submit" disabled={!isFormValid || isProcessing}>
              {isProcessing ? 'Processing payment…' : 'Continue to payment'}
              {!isProcessing && <span>→</span>}
            </button>
            <p className="form-footnote">
              Your card details are used only to demonstrate form validation.
            </p>
          </form>


        </section>
      </section>


      {showPaymentModal && status !== 'idle' && (
        <div className="payment-modal-backdrop">
          <section
            key={status}
            className={`payment-modal status-${status}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
            aria-live="polite"
          >
            <div className={`payment-animation animation-${status}`} aria-hidden="true">
              {status === 'processing' && <span className="processing-spinner" />}
              {status === 'success' && <span className="success-check">✓</span>}
              {status === 'failed' && <span className="failure-cross">×</span>}
              {status === 'timeout' && <span className="timeout-clock">!</span>}
            </div>
            <p className="eyebrow">{status === 'processing' ? 'PLEASE WAIT' : 'PAYMENT UPDATE'}</p>
            <h2 id="payment-modal-title">
              {status === 'processing' ? 'Processing payment' :
                status === 'success' ? 'Payment successful!' :
                  status === 'failed' ? 'Payment failed' : 'Payment timed out'}
            </h2>
            <p className="payment-modal-copy">{statusCopy[status]}</p>
            <p className="payment-modal-amount">
              {currentTransaction && formatMoney(currentTransaction.amount, currentTransaction.currency)}
            </p>
            <p className="payment-modal-attempt">Attempt {attempt} of 3</p>
            {transactionId && <p className="payment-modal-reference">Transaction ID: {transactionId}</p>}
            {status === 'processing' ? (
              <div className="modal-processing-track"><span /></div>
            ) : (
              <div className="payment-modal-actions">
                {['failed', 'timeout'].includes(status) && attempt < 3 && (
                  <button type="button" className="secondary-button" onClick={retryPayment}>
                    Retry payment
                  </button>
                )}
                {['failed', 'timeout'].includes(status) && attempt >= 3 && (
                  <p className="retry-limit">Maximum retry attempts reached.</p>
                )}
                <button type="button" className="modal-done-button" onClick={handleNewPayment}>
                  {status === 'success' ? 'Make another payment' : 'Start new payment'}
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      <section className="history-section" aria-labelledby="history-title">
        <div className="history-heading">
          <div>
            <p className="eyebrow">YOUR ACTIVITY</p>
            <h2 id="history-title">Transaction history</h2>
          </div>
          <span className="history-count">{history.length} transaction{history.length === 1 ? '' : 's'}</span>
        </div>

        {history.length === 0 ? (
          <p className="empty-history">Your completed and attempted payments will appear here.</p>
        ) : (
          <div className="history-list">
            {history.map((item) => (
              <button type="button" className="history-item" key={item.transactionId}
                onClick={() => selectTransaction(item.transactionId)}>
                <span className={`history-status status-dot-${item.status}`} />
                <span className="history-main">
                  <strong>{formatMoney(item.amount, item.currency)}</strong>
                  <small>{item.cardholder} · {new Date(item.timestamp).toLocaleString()}</small>
                </span>
                <span className={`history-badge badge-${item.status}`}>{item.status}</span>
              </button>
            ))}
          </div>
        )}

        {selectedTransaction && (
          <div className="transaction-modal-backdrop" onClick={() => selectTransaction('')}>
            <section
              className="transaction-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="transaction-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="transaction-modal-heading">
                <div>
                  <p className="eyebrow">PAYMENT RECEIPT</p>
                  <h2 id="transaction-modal-title">Transaction details</h2>
                </div>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => selectTransaction('')}
                  aria-label="Close transaction details"
                >
                  ×
                </button>
              </div>
              <div className={`modal-status status-${selectedTransaction.status}`}>
                <span className={`history-status status-dot-${selectedTransaction.status}`} />
                <strong>{selectedTransaction.status}</strong>
              </div>
              <div className="modal-amount">
                {formatMoney(selectedTransaction.amount, selectedTransaction.currency)}
              </div>
              <p className="modal-reference">Transaction ID · {selectedTransaction.transactionId}</p>
              <div className="modal-detail-list">
                <p><span>Cardholder</span><strong>{selectedTransaction.cardholder}</strong></p>
                <p><span>Date & time</span><strong>{new Date(selectedTransaction.timestamp).toLocaleString()}</strong></p>
                <p><span>Attempt</span><strong>{selectedTransaction.attempt} of 3</strong></p>
                <p><span>Message</span><strong>{selectedTransaction.message}</strong></p>
              </div>
              <button type="button" className="modal-done-button" onClick={() => selectTransaction('')}>
                Done
              </button>
            </section>
          </div>
        )}
      </section>

      <footer>SMOOTH PAY DEMO <span>•</span> FRONTEND ASSIGNMENT</footer>
    </main>
  )
}
