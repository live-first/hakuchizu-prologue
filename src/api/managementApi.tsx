'use client'

import { useQuery } from '@tanstack/react-query'
import { axios } from './baseApi'

type ManagementApiParams = {
  name?: string
  startDate?: Date
  endDate?: Date
}

const formatDate = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

export const useManagementApi = ({ name, startDate, endDate }: ManagementApiParams) => {
  const params = {
    name,
    startdate: startDate ? formatDate(startDate) : undefined,
    enddate: endDate ? formatDate(endDate) : undefined,
  }

  const getManagement = useQuery({
    queryKey: ['management', params],
    queryFn: async () => {
      return await axios.get(
        'AKfycbxGtGo6BRZF83QbGDEx4KeVrTI0L-xJQpKWjFgeHOOruEi2_v8A7PysPEAppARmJCdr/exec',
        { params },
      )
    },
  })

  return { getManagement }
}
