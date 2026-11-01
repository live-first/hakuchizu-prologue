import { useManagementApi } from '@/api/managementApi'
import { Users } from '@/const/user'
import { ManagementResponse } from '@/domain/management'
import { UserType } from '@/domain/user'
import { useStore } from '@/store/useStore'

export const ManagementView = () => {
  const { getItem } = useStore('user')
  const user = JSON.parse(getItem()!) as UserType
  const { getManagement } = useManagementApi({
    name: user.key || '',
  })
  const viewData = getManagement.data?.data as ManagementResponse

  return (
    <div className='flex flex-col gap-12 pt-8 justify-center items-center pb-40 px-1 md:px-6'>
      <div className='flex fixed justify-between top-0'>
        <p>{Users.find((u) => u.key === viewData?.name)?.name || viewData?.name}</p>
        <p>更新日時：{viewData?.updateTime}</p>
      </div>
      <div className='flex flex-col gap-3'>
        {viewData?.data &&
          viewData.data.map((item, index) => {
            return (
              <div key={index} className='flex flex-col gap-3'>
                <p>{item.date}</p>
                {item.hikaru && (
                  <div className='flex flex-col gap-3'>
                    <p>写メ：{item.hikaru.picture}</p>
                    <p>サありチェキ：{item.hikaru.cheki}</p>
                  </div>
                )}
                {item.koko && (
                  <div className='flex flex-col gap-3'>
                    <p>写メ：{item.koko.picture}</p>
                    <p>サありチェキ：{item.koko.cheki}</p>
                  </div>
                )}
                {item.matsuri && (
                  <div className='flex flex-col gap-3'>
                    <p>写メ：{item.matsuri.picture}</p>
                    <p>サありチェキ：{item.matsuri.cheki}</p>
                  </div>
                )}
                {item.mio && (
                  <div className='flex flex-col gap-3'>
                    <p>写メ：{item.mio.picture}</p>
                    <p>サありチェキ：{item.mio.cheki}</p>
                  </div>
                )}
                {item.aki && (
                  <div className='flex flex-col gap-3'>
                    <p>写メ：{item.aki.picture}</p>
                    <p>サありチェキ：{item.aki.cheki}</p>
                  </div>
                )}
                {item.sayaka && (
                  <div className='flex flex-col gap-3'>
                    <p>写メ：{item.sayaka.picture}</p>
                    <p>サありチェキ：{item.sayaka.cheki}</p>
                  </div>
                )}
                {item.kira && (
                  <div className='flex flex-col gap-3'>
                    <p>写メ：{item.kira.picture}</p>
                    <p>サありチェキ：{item.kira.cheki}</p>
                  </div>
                )}
                <p>動員数：{item.customerTotal}</p>
              </div>
            )
          })}
      </div>
    </div>
  )
}
