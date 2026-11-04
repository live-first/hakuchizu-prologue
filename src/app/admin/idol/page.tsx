'use client'

import { SingleViewLayout } from '@/layouts/SingleViewLayout'
import { useStore } from '@/store/useStore'
import { ManagementView } from '@/views/admin/management'
import { MemberHeaderView } from '@/views/admin/memberHeader'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Idol() {
  const { getItem } = useStore('user')
  const router = useRouter()
  const isLoggedIn = Boolean(getItem())

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/admin/login')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!isLoggedIn) return null

  return (
    <SingleViewLayout header={<MemberHeaderView />} main={<ManagementView />} />
  )
}
