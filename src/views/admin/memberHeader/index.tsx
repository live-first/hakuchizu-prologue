'use client'

import { cn } from '@/components/utils'
import { Header } from '@/templates/header'
import { useRouter } from 'next/navigation'
import { useStore } from '@/store/useStore'
import { UserType } from '@/domain/user'

export const MemberHeaderView = ({ url }: { url?: string }) => {
  const { getItem, removeItem } = useStore('user')
  const user = JSON.parse(getItem()!) as UserType
  const router = useRouter()
  const Logo = () => {
    return (
      <p className='font-bold text-lg flex justify-center'>{user.name}</p>
    )
  }

  type HeaderCellProps = {
    label: string
    url: string
    active?: boolean
    className?: string
  }

  const HeaderPcCell = (props: HeaderCellProps) => {
    const { label, url, active, className } = props
    return (
      <button
        className={cn(
          'flex flex-col h-full font-bold  hover:text-secondary py-1 px-3 text-krf-pink text-shadow-lg whitespace-nowrap justify-center',
          active ? 'text-secondary' : 'hover:cursor-pointer',
          className,
        )}
        onClick={() => router.push(url)}
      >
        {label}
      </button>
    )
  }

  const HeaderSpCell = (props: HeaderCellProps) => {
    const { label, url } = props
    return (
      <button
        className='flex flex-col py-2 gap-1 font-bold items-center hover:cursor-pointer'
        onClick={() => router.push(url)}
      >
        <div className='flex'>{label}</div>
      </button>
    )
  }

  return (
    <Header
      logoArea={<Logo />}
      pcView={
        <div className='flex rounded-l-full'>
          <HeaderPcCell label='トップ' url='/admin/idol' active={url === 'home'} />
          <button
            className={cn(
              'flex flex-col h-full font-bold bg-secondary text-white hover:text-[#6f95ff] px-4 text-krf-pink text-shadow-lg whitespace-nowrap justify-center',
            )}
            onClick={() => {
              removeItem()
              router.push('/admin/login')
            }}
          >
            LOGOUT
          </button>
        </div>
      }
      spView={
        <div className='flex flex-col gap-6 pt-16 px-4 bg-blue-200 h-dvh'>
          <HeaderSpCell label='トップ' url='/admin/idol' />
          <button
            className={cn(
              'flex flex-col font-bold hover:text-[#6f95ff] px-4 text-krf-pink text-shadow-lg whitespace-nowrap justify-center',
            )}
            onClick={() => {
              removeItem()
              router.push('/admin/login')
            }}
          >
            LOGOUT
          </button>
        </div>
      }
    />
  )
}
