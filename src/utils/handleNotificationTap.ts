import { createNavigationContainerRef, CommonActions } from '@react-navigation/native'
import { AppTabParamList } from '../navigation/types'

type NavRef = ReturnType<typeof createNavigationContainerRef<AppTabParamList>>

let _ref: NavRef | null = null

export function setNavigationRef(ref: NavRef) {
  _ref = ref
}

export function handleNotificationTap(response: any) {
  if (!_ref?.isReady()) return
  const data = response?.notification?.request?.content?.data
  if (data?.type === 'order_status' && data?.order_id) {
    _ref.dispatch(
      CommonActions.navigate({
        name: 'HomeTab',
        params: { screen: 'OrderDetail', params: { orderId: data.order_id as number } },
      }),
    )
  } else {
    _ref.dispatch(CommonActions.navigate({ name: 'HomeTab' }))
  }
}
