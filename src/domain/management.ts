/**
 * メンバーごとの販売データ
 */
export type MemberData = {
  picture: number
  cheki: number
}

/**
 * 日別データ
 */
export type DailyData = {
  date: string // yyyyMMdd
  title?: string
  place?: string
  cash?: number
  butte?: number
  cost?: number
  customerTotal: number

  hikaru?: MemberData
  koko?: MemberData
  matsuri?: MemberData
  mio?: MemberData
  aki?: MemberData
  sayaka?: MemberData
  kira?: MemberData
}

/**
 * APIレスポンス
 */
export type ManagementResponse = {
  updateTime: string // yyyyMMddHHmmss
  name: string
  startdate: string
  enddate: string
  data: DailyData[]
}

/**
 * APIエラーレスポンス
 */
export type ManagementErrorResponse = {
  status: 'error'
  message: string
}
