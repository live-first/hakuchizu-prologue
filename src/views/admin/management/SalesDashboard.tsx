'use client'

import { UserType } from '@/domain/user'
import { Table } from '@heroui/react'
import React, { useMemo, useState } from 'react'

// 販売価格
const PICTURE_PRICE = 1000
const CHEKI_PRICE = 2000
const BACK_THRESHOLD = 300000
const STANDARD_BACK_RATE = 0.3
const HIGH_BACK_RATE = 0.4

type SalesItem = {
  date: string
  title?: string
  place?: string
  cash?: number // 現金売上
  butte?: number // 物販手数料
  cost?: number // 経費
  customerTotal: number
  [key: string]: any
}

type Props = {
  data: SalesItem[]
  user: UserType
  users: UserType[]
}

const getMemberSales = (items: SalesItem[], memberKey?: string) => {
  if (!memberKey) return 0

  return items.reduce((sum, item) => {
    const picture = item[memberKey]?.picture ?? 0
    const cheki = item[memberKey]?.cheki ?? 0
    return sum + picture * PICTURE_PRICE + cheki * CHEKI_PRICE
  }, 0)
}

const getBackRate = (sales: number) =>
  sales >= BACK_THRESHOLD ? HIGH_BACK_RATE : STANDARD_BACK_RATE

const toAmount = (value?: number | string) => {
  if (typeof value === 'number') return value
  const parsed = Number(value?.replace(/[,$¥\s]/g, '') ?? 0)
  return Number.isFinite(parsed) ? parsed : 0
}

export default function SalesDashboard({ data, user, users }: Props) {
  const isAdmin = user.key === 'all'

  const [displayMonth, setDisplayMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')

  const periodStart = new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1, 21)
  const periodEnd = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 20)
  const previousPeriodStart = new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 2, 21)
  const previousPeriodEnd = new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1, 20)
  const toDateKey = (date: Date) =>
    `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  const startDate = toDateKey(periodStart)
  const endDate = toDateKey(periodEnd)
  const previousStartDate = toDateKey(previousPeriodStart)
  const previousEndDate = toDateKey(previousPeriodEnd)

  // 表示対象メンバー
  const members = isAdmin
    ? users.filter((u) => u.key !== 'all')
    : users.filter((u) => u.key === user.key)

  // 期間で絞り込み
  const filteredData = useMemo(() => {
    return data
      .filter((item) => {
        if (item.date < startDate) {
          return false
        }
        if (item.date > endDate) {
          return false
        }
        return true
      })
      .sort((a, b) =>
        sortOrder === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
      )
  }, [data, startDate, endDate, sortOrder])

  const previousPeriodData = useMemo(
    () => data.filter((item) => item.date >= previousStartDate && item.date <= previousEndDate),
    [data, previousStartDate, previousEndDate],
  )

  // メンバー別集計
  const summary = useMemo(() => {
    return members.map((member) => {
      const sales = getMemberSales(filteredData, member.key)
      const previousSales = getMemberSales(previousPeriodData, member.key)

      return {
        ...member,
        sales,
        backRate: getBackRate(sales),
        back: Math.round(sales * getBackRate(sales)),
        previousBack: Math.round(previousSales * getBackRate(previousSales)),
      }
    })
  }, [filteredData, members, previousPeriodData])

  const totalBack = summary.reduce((sum, item) => sum + item.back, 0)
  const previousTotalBack = summary.reduce((sum, item) => sum + item.previousBack, 0)

  const formatYen = (value: number) => `¥${value.toLocaleString('ja-JP')}`

  const formatChange = (current: number, previous: number, format: (value: number) => string) => {
    if (previous === 0) return '前月実績なし'
    const difference = current - previous
    const sign = difference > 0 ? '+' : difference < 0 ? '-' : ''
    const value = format(Math.abs(difference))
    const percentage = ((difference / previous) * 100).toFixed(1)
    return `前月比 ${sign}${value} (${sign}${percentage}%)`
  }

  const formatDate = (date: string) => `${date.slice(0, 4)}/${date.slice(4, 6)}/${date.slice(6, 8)}`

  return (
    <div className='space-y-6 text-gray-900'>
      {/* ヘッダー */}
      <div>
        <h1 className='text-2xl font-bold'>売上管理</h1>
        <p className='mt-1 text-sm text-gray-500'>
          {isAdmin ? '全メンバーの販売実績' : `${user.name}の販売実績`}
        </p>
      </div>

      {/* 対象月 */}
      <div className='flex flex-col items-center gap-1 rounded-xl border bg-white p-4'>
        <div className='flex items-center gap-6'>
          <button
            type='button'
            aria-label='前月'
            onClick={() =>
              setDisplayMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))
            }
            className='rounded-lg border px-3 py-1 text-lg hover:bg-gray-50'
          >
            ‹
          </button>
          <p className='min-w-20 text-center text-lg font-bold'>{displayMonth.getMonth() + 1}月</p>
          <button
            type='button'
            aria-label='翌月'
            onClick={() =>
              setDisplayMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }
            className='rounded-lg border px-3 py-1 text-lg hover:bg-gray-50'
          >
            ›
          </button>
        </div>
        <p className='text-sm text-gray-500'>
          {formatDate(toDateKey(periodStart))}〜{formatDate(toDateKey(periodEnd))}
        </p>
      </div>

      {/* バック・前月比較 */}
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
        <div className='rounded-xl border bg-white p-5'>
          <p className='text-sm text-gray-500'>トータルバック額</p>
          <p className='mt-2 text-2xl font-bold'>{formatYen(totalBack)}</p>
          <p className='mt-1 text-xs text-gray-500'>前月 {formatYen(previousTotalBack)}</p>
          <p className='mt-1 text-xs text-gray-500'>
            {formatChange(totalBack, previousTotalBack, formatYen)}
          </p>
        </div>

        <div className='rounded-xl border bg-white p-5'>
          <p className='text-sm text-gray-500'>現場数</p>
          <p className='mt-2 text-2xl font-bold'>{filteredData.length}現場</p>
          <p className='mt-1 text-xs text-gray-500'>前月 {previousPeriodData.length}現場</p>
          <p className='mt-1 text-xs text-gray-500'>
            {formatChange(
              filteredData.length,
              previousPeriodData.length,
              (value) => `${value}現場`,
            )}
          </p>
        </div>
      </div>

      {/* メンバー別集計 */}

      <section className='overflow-hidden rounded-xl border bg-white'>
        <div className='border-b p-4'>
          <h2 className='font-bold'>メンバー別売上</h2>
        </div>

        <div className='overflow-x-auto'>
          <Table>
            <Table.ScrollContainer className='max-h-[400px] overflow-y-auto'>
              <Table.Content className='min-w-[600px]'>
                <Table.Header className='sticky top-0 z-10 bg-surface-secondary'>
                  <Table.Column isRowHeader>メンバー</Table.Column>
                  <Table.Column className='text-right'>売上額</Table.Column>
                  <Table.Column className='text-right'>バック率</Table.Column>
                  <Table.Column className='text-right'>バック額</Table.Column>
                </Table.Header>
                <Table.Body>
                  <Table.Collection>
                    {summary.map((item) => (
                      <Table.Row key={item.key}>
                        <Table.Cell className='p-3 font-medium'>{item.name}</Table.Cell>
                        <Table.Cell className='p-3 text-right'>{formatYen(item.sales)}</Table.Cell>
                        <Table.Cell className='p-3 text-right'>{item.backRate * 100}%</Table.Cell>
                        <Table.Cell className='p-3 text-right text-base font-bold'>
                          {formatYen(item.back)}
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Collection>
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </div>
      </section>

      {/* 日別売上 */}
      <section className='overflow-hidden rounded-xl border bg-white'>
        <div className='flex items-center justify-between border-b p-4'>
          <div>
            <h2 className='font-bold'>日別販売実績</h2>
            <p className='mt-1 text-xs text-gray-500'>{filteredData.length}件</p>
          </div>

          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className='rounded-lg border px-3 py-2 text-xs'
          >
            {sortOrder === 'desc' ? '新しい順 ↓' : '古い順 ↑'}
          </button>
        </div>

        <div className='overflow-x-auto'>
          <Table>
            <Table.ScrollContainer className='h-[1000px] overflow-y-auto'>
              <Table.Content className={isAdmin ? 'min-w-[1100px]' : 'min-w-[600px]'}>
                <Table.Header className='sticky top-0 z-10 bg-surface-secondary'>
                  <Table.Column isRowHeader>日付</Table.Column>
                  <Table.Column>イベント名</Table.Column>
                  <Table.Column>会場名</Table.Column>
                  {members.map((member) => (
                    <Table.Column key={member.key} className='text-center'>
                      {member.name}
                    </Table.Column>
                  ))}
                  <Table.Column className='text-right'>動員数</Table.Column>
                  {isAdmin && <Table.Column className='text-right'>現金売上</Table.Column>}
                  {isAdmin && <Table.Column className='text-right'>物販手数料</Table.Column>}
                  {isAdmin && <Table.Column className='text-right'>経費</Table.Column>}
                </Table.Header>
                <Table.Body>
                  <Table.Collection>
                    {filteredData.map((item, index) => {
                      const picture = members.reduce(
                        (sum, m) => sum + (m.key ? (item[m.key]?.picture ?? 0) : 0),
                        0,
                      )

                      const cheki = members.reduce(
                        (sum, m) => sum + (m.key ? (item[m.key]?.cheki ?? 0) : 0),
                        0,
                      )

                      const sales = picture * PICTURE_PRICE + cheki * CHEKI_PRICE

                      return (
                        <Table.Row
                          key={`${item.date}-${index}`}
                          className='border-t hover:bg-gray-50'
                        >
                          <Table.Cell className='whitespace-nowrap p-3 font-medium'>
                            {formatDate(item.date)}
                          </Table.Cell>
                          <Table.Cell className='p-3'>{item.title || '-'}</Table.Cell>
                          <Table.Cell className='p-3'>{item.place || '-'}</Table.Cell>

                          {members.map((member) => {
                            const p = member.key ? (item[member.key]?.picture ?? 0) : 0
                            const c = member.key ? (item[member.key]?.cheki ?? 0) : 0

                            return (
                              <Table.Cell key={member.key} className='p-3 text-center'>
                                <div className='font-medium'>
                                  {formatYen(p * PICTURE_PRICE + c * CHEKI_PRICE)}
                                </div>
                                <div className='mt-1 text-xs text-gray-400'>
                                  写メ {p}
                                  <br />
                                  チェキ {c}
                                </div>
                              </Table.Cell>
                            )
                          })}

                          <Table.Cell className='p-3 text-right'>
                            {item.customerTotal ?? 0}人
                          </Table.Cell>

                          {isAdmin && (
                            <>
                              <Table.Cell className='p-3 text-right'>
                                {formatYen(toAmount(item.cash))}
                              </Table.Cell>
                              <Table.Cell className='p-3 text-right'>
                                {formatYen(toAmount(item.butte))}
                              </Table.Cell>
                              <Table.Cell className='p-3 text-right'>
                                {formatYen(toAmount(item.cost))}
                              </Table.Cell>
                            </>
                          )}
                        </Table.Row>
                      )
                    })}
                  </Table.Collection>
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </div>

        {filteredData.length === 0 && (
          <p className='p-8 text-center text-sm text-gray-400'>該当するデータがありません。</p>
        )}
      </section>
    </div>
  )
}
