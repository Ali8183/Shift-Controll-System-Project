import dayjs from 'dayjs'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(localizedFormat)
dayjs.extend(customParseFormat)

export const formatDate = (value?: string | Date | null, fallback = '-') => {
  if (!value) return fallback
  return dayjs(value).format('DD.MM.YYYY')
}

export const formatDateTime = (value?: string | Date | null, fallback = '-') => {
  if (!value) return fallback
  return dayjs(value).format('DD.MM.YYYY HH:mm')
}

export const parseTime = (time: string) => dayjs(time, 'HH:mm:ss')

export const formatTime = (value?: string | Date | null, fallback = '-') => {
  if (!value) return fallback
  return dayjs(value).format('HH:mm')
}

export const toIsoDate = (value: string | Date) => dayjs(value).format('YYYY-MM-DD')

export const toIsoTime = (value: string | Date) => dayjs(value).format('HH:mm')

