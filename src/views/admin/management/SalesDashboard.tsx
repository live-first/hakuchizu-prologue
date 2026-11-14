'use client'

import { UserType } from '@/domain/user'
import { Table } from '@heroui/react'
import React, { useMemo, useState } from 'react'

// 販売価格
const PICTURE_PRICE = 1000
const CHEKI_PRICE = 2000

type SalesItem = {
  date: string
  title?: string
  place?: string
  customerTotal: number
  [key: string]: any
}

type Props = {
  data: SalesItem[]
  user: UserType
  users: UserType[]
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
  const toDateKey = (date: Date) =>
    `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  const startDate = toDateKey(periodStart)
  const endDate = toDateKey(periodEnd)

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

  // メンバー別集計
  const summary = useMemo(() => {
    return members.map((member) => {
      const memberKey = member.key
      const picture = memberKey
        ? filteredData.reduce((sum, item) => sum + (item[memberKey]?.picture ?? 0), 0)
        : 0

      const cheki = memberKey
        ? filteredData.reduce((sum, item) => sum + (item[memberKey]?.cheki ?? 0), 0)
        : 0

      return {
        ...member,
        picture,
        cheki,
        total: picture * PICTURE_PRICE + cheki * CHEKI_PRICE,
      }
    })
  }, [filteredData, members])

  const totalPicture = summary.reduce((sum, item) => sum + item.picture, 0)

  const totalCheki = summary.reduce((sum, item) => sum + item.cheki, 0)

  const totalSales = totalPicture * PICTURE_PRICE + totalCheki * CHEKI_PRICE

  const formatYen = (value: number) => `¥${value.toLocaleString('ja-JP')}`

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

      {/* 売上サマリー */}
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
        <div className='rounded-xl border bg-white p-5'>
          <p className='text-sm text-gray-500'>売上合計</p>
          <p className='mt-2 text-2xl font-bold'>{formatYen(totalSales)}</p>
        </div>

        <div className='rounded-xl border bg-white p-5'>
          <p className='text-sm text-gray-500'>写メ券販売枚数</p>
          <p className='mt-2 text-2xl font-bold'>
            {totalPicture.toLocaleString()}
            <span className='ml-1 text-sm'>枚</span>
          </p>
          <p className='mt-1 text-xs text-gray-400'>{formatYen(totalPicture * PICTURE_PRICE)}</p>
        </div>

        <div className='rounded-xl border bg-white p-5'>
          <p className='text-sm text-gray-500'>チェキ券販売枚数</p>
          <p className='mt-2 text-2xl font-bold'>
            {totalCheki.toLocaleString()}
            <span className='ml-1 text-sm'>枚</span>
          </p>
          <p className='mt-1 text-xs text-gray-400'>{formatYen(totalCheki * CHEKI_PRICE)}</p>
        </div>
      </div>

      {/* メンバー別集計 */}
      {isAdmin && (
        <section className='overflow-hidden rounded-xl border bg-white'>
          <div className='border-b p-4'>
            <h2 className='font-bold'>メンバー別売上</h2>
          </div>

          <div className='overflow-x-auto'>
            <Table>
              <Table.ScrollContainer className='h-[400px] overflow-y-auto'>
                <Table.Content className='min-w-[600px]'>
                  <Table.Header className='sticky top-0 z-10 bg-surface-secondary'>
                    <Table.Column isRowHeader>メンバー</Table.Column>
                    <Table.Column>写メ券</Table.Column>
                    <Table.Column>チェキ券</Table.Column>
                    <Table.Column>売上金額</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    <Table.Collection>
                      {summary.map((item) => (
                        <Table.Row key={item.key}>
                          <Table.Cell className='p-3 font-medium'>{item.name}</Table.Cell>
                          <Table.Cell className='p-3 text-right'>
                            {item.picture.toLocaleString()}枚
                          </Table.Cell>
                          <Table.Cell className='p-3 text-right'>
                            {item.cheki.toLocaleString()}枚
                          </Table.Cell>
                          <Table.Cell className='p-3 text-right font-bold'>
                            {formatYen(item.total)}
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
      )}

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
              <Table.Content className='min-w-[600px]'>
                <Table.Header className='sticky top-0 z-10 bg-surface-secondary'>
                  <Table.Column isRowHeader>日付</Table.Column>
                  <Table.Column>イベント名</Table.Column>
                  <Table.Column>会場名</Table.Column>
                  {members.map((member) => (
                    <Table.Column key={member.key} className='text-center'>
                      {member.name}
                    </Table.Column>
                  ))}
                  {isAdmin && <Table.Column className='text-right'>来場者数</Table.Column>}
                  <Table.Column className='text-right'>売上合計</Table.Column>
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

                          {isAdmin && (
                            <Table.Cell className='p-3 text-right'>
                              {item.customerTotal ?? 0}人
                            </Table.Cell>
                          )}

                          <Table.Cell className='whitespace-nowrap p-3 text-right font-bold'>
                            {formatYen(sales)}
                          </Table.Cell>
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
