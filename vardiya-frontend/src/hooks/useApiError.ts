import { useEffect } from 'react'
import { App } from 'antd'
import { ApiError } from '../api/client'

export const useApiError = (error: unknown) => {
  const { message } = App.useApp()

  useEffect(() => {
    if (!error) return

    const apiError = error instanceof ApiError ? error : new ApiError('Bilinmeyen bir hata oluştu.')
    const description = apiError.errors.length > 0 ? apiError.errors.join(', ') : apiError.message

    message.error(description)
  }, [error, message])
}

