
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockGateway } from '../services/mockGateway'

const MAX_ATTEMPTS = 3
const TIMEOUT_MS = 6000

function updateHistory(history, transaction) {
  const existingIndex = history.findIndex(
    (item) => item.transactionId === transaction.transactionId
  )

  if (existingIndex === -1) {
    return [transaction, ...history]
  }

  return history.map((item, index) =>
    index === existingIndex
      ? { ...item, ...transaction }
      : item
  )
}

export const usePaymentStore = create(
  persist(
    (set, get) => {
      // Handles both the first payment attempt and retries.
      async function runPayment(paymentDetails, isRetry = false) {
        const currentState = get()

        // Prevent multiple simultaneous payment requests.
        if (currentState.status === 'processing') return

        if (isRetry && (
          !currentState.transactionId ||
          currentState.attempt >= MAX_ATTEMPTS
        )) {
          return
        }

        // Generate an ID only for the first attempt.
        const transactionId = isRetry
          ? currentState.transactionId
          : crypto.randomUUID()//this is the main

        const attempt = isRetry
          ? currentState.attempt + 1
          : 1

        const payload = isRetry
          ? currentState.currentPayment
          : {
              ...paymentDetails,
              transactionId,
            }

        const timestamp =
          currentState.history.find(
            (item) => item.transactionId === transactionId
          )?.timestamp || new Date().toISOString()

        // Immediately update the UI to Processing.
        set((state) => ({
          status: 'processing',
          transactionId,
          attempt,
          errorMessage: '',
          currentPayment: payload,
          currentTransaction: null,

          history: updateHistory(state.history, {
            transactionId,
            amount: payload.amount,
            currency: payload.currency,
            cardholder: payload.name,
            status: 'processing',
            attempt,
            timestamp,
            message: 'Payment is being processed',
          }),
        }))

        const controller = new AbortController()

        const timeoutId = setTimeout(() => {
          controller.abort()
        }, TIMEOUT_MS)

        try {
          // Send the payment payload to our simulated gateway.
          const result = await mockGateway(
            payload,
            controller.signal
          )

          clearTimeout(timeoutId)

          const finalStatus = result.status

          const message = finalStatus === 'success'
            ? result.message
            : result.reason

          const transaction = {
            transactionId,
            amount: payload.amount,
            currency: payload.currency,
            cardholder: payload.name,
            status: finalStatus,
            attempt,
            timestamp,
            message,
          }

          set((state) => ({
            status: finalStatus,
            errorMessage:
              finalStatus === 'failed' ? message : '',
            currentTransaction: transaction,
            history: updateHistory(state.history, transaction),
          }))
        } catch (error) {
          clearTimeout(timeoutId)

          const isTimeout = error.name === 'AbortError'

          const finalStatus = isTimeout
            ? 'timeout'
            : 'failed'

          const message = isTimeout
            ? 'Payment request timed out. Please try again.'
            : 'Unable to reach the payment service. Please try again.'

          const transaction = {
            transactionId,
            amount: payload.amount,
            currency: payload.currency,
            cardholder: payload.name,
            status: finalStatus,
            attempt,
            timestamp,
            message,
          }

          set((state) => ({
            status: finalStatus,
            errorMessage: message,
            currentTransaction: transaction,
            history: updateHistory(state.history, transaction),
          }))
        }
      }

      return {
        status: 'idle',
        transactionId: null,
        attempt: 0,
        errorMessage: '',
        currentPayment: null,
        currentTransaction: null,
        history: [],
        selectedTransaction: null,
        startPayment: (paymentDetails) =>
          runPayment(paymentDetails, false),

        retryPayment: () => {
          const state = get()

          if (
            !state.currentPayment ||
            state.attempt >= MAX_ATTEMPTS ||
            !['failed', 'timeout'].includes(state.status)
          ) {
            return
          }

          return runPayment(state.currentPayment, true)
        },

        selectTransaction: (transactionId) => {
          const transaction = get().history.find(
            (item) => item.transactionId === transactionId
          )

          set({ selectedTransaction: transaction || null })
        },
        resetPayment: () => {
          set({
            status: 'idle',
            transactionId: null,
            attempt: 0,
            errorMessage: '',
            currentPayment: null,
            currentTransaction: null,
            selectedTransaction: null,
          })
        },
      }
    },
    {
      name: 'payflow-transactions',
      partialize: (state) => ({
        history: state.history,
      }),
    }
  )
)
