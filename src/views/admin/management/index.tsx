import { useManagementApi } from '@/api/managementApi'
import { Users } from '@/const/user'
import { ManagementResponse } from '@/domain/management'
import { UserType } from '@/domain/user'
import { useStore } from '@/store/useStore'
import { Accordion } from '@heroui/react'
import { FaChevronDown } from 'react-icons/fa'
import SalesDashboard from './SalesDashboard'

export const ManagementView = () => {
  const { getItem } = useStore('user')
  const user = JSON.parse(getItem()!) as UserType
  const { getManagement } = useManagementApi({
    name: user.key || '',
  })
  const viewData = getManagement.data?.data as ManagementResponse

  return (
    <div className='flex flex-col gap-12 pt-8 justify-center items-center pb-40 px-1 w-full md:px-6'>
      <div className='fixed bottom-0 right-0'>
        <p className='text-sm text-gray-300 pr-2'>更新日時：{viewData?.updateTime}</p>
      </div>
      <div className='flex flex-col gap-3 w-full'>
        <SalesDashboard data={viewData?.data || []} user={user} users={Users} />
        <Accordion allowsMultipleExpanded className='w-full'>
          {viewData?.data &&
            viewData.data.map((item, index) => {
              return (
                <Accordion.Item key={index}>
                  <Accordion.Heading>
                    <Accordion.Trigger>
                      {item.date}
                      <Accordion.Indicator>
                        <FaChevronDown />
                      </Accordion.Indicator>
                    </Accordion.Trigger>
                  </Accordion.Heading>
                  <Accordion.Panel>
                    <Accordion.Body>
                      {item.hikaru && (
                        <div className='flex w-full'>
                          <div className='w-1/3'>佐藤ひかる</div>
                          <p>写メ：{item.hikaru.picture}</p>
                          <p>サありチェキ：{item.hikaru.cheki}</p>
                        </div>
                      )}
                    </Accordion.Body>
                  </Accordion.Panel>
                </Accordion.Item>
              )
            })}
        </Accordion>
      </div>
    </div>
  )
}
