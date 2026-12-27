/**
 * @export public
 * @doc_name 跨设备事件
 * @doc_index 5
 * @doc_directory device
 * @module miot/device
 * @description
 * 跨设备事件，与 DeviceEvent 分开，当前设备的推送不会进入这里。
 * @since 10122(11.12)
 */
/**
 * 跨设备事件集合
 * @namespace CrossDeviceEvent
 * @since 10122(11.12)
 */
export const CrossDeviceEvent = {
  /**
   * 接收 crossDevice.getDeviceWifi().subscribeMessages 订阅到的消息。
   * 订阅多台设备时，消息都从这个事件进来，用 device.deviceID 判断来源。
   * spec 属性值可能是数组形式（如 [true]），取值时请兼容。
   * @since 10122(11.12)
   * @event
   * @param {CrossDevice} device 消息来源设备的跨设备对象
   * @param {Map<string, any>} messages key 为订阅时传的 name，value 为属性值
   * @param {Array<{key: string, time: number, value: any}>} originData 原始数据
   * @example
   * const listener = CrossDeviceEvent.deviceReceivedMessages.addListener((device, messages, originData) => {});
   * listener.remove();
   */
  deviceReceivedMessages: {
  },
};
export default CrossDeviceEvent;