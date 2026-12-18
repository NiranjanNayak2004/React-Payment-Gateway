
export function mockGateway(paymentPayload, signal) {
  return new Promise((resolve, reject) => {
    let timerId

    function cleanup() {
      clearTimeout(timerId)
      signal.removeEventListener('abort', handleAbort)
    }

    function handleAbort() {
      cleanup()

      const error = new Error('Payment request was cancelled')
      error.name = 'AbortError'

      reject(error)
    }
    if (signal.aborted) {
      handleAbort()
      return
    }

    signal.addEventListener('abort', handleAbort, { once: true })

    const random = Math.random()

    let delay
    let result

    if (random < 0.60) {
      delay = 2000
      result = {
        status: 'success',
        transactionId: paymentPayload.transactionId,
        message: 'Payment completed successfully',
      }
    } else if (random < 0.85) {
      delay = 2000
      result = {
        status: 'failed',
        transactionId: paymentPayload.transactionId,
        reason: 'Insufficient funds',
      }
    } else {
      delay = 8000
      result = {
        status: 'success',
        transactionId: paymentPayload.transactionId,
        message: 'Payment completed successfully',
      }
    }

    timerId = setTimeout(() => {
      cleanup()
      resolve(result)
    }, delay)
  })
}
