import { CommonActions } from '@react-navigation/native'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _ref: any = null

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setNavigationRef(ref: any) {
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
