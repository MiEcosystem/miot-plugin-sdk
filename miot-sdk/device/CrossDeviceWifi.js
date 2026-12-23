/**
 * @export public
 * @doc_name 跨设备 wifi 模块
 * @doc_index 4
 * @doc_directory device
 * @module miot/device
 * @description
 * 跨设备 wifi 对象，通过 crossDevice.getDeviceWifi() 获取，用于订阅插件当前设备以外的同账号设备的属性 / 事件。
 * 与当前设备的 IDeviceWifi 完全独立：不继承、不调用 WifiDevice，原生侧使用独立模块 MIOTCrossDevice。
 * @since 10122(11.12)
 */
/**
 * 跨设备错误码
 * @since 10122(11.12)
 */
export const CrossDeviceErrorCode = {
  /** 参数非法（did 为空或为当前设备 did、names 为空），或当前 App 版本不支持 */
  INVALID_PARAM: -1,
  /** 无权限访问 / 订阅该设备 */
  NO_PERMISSION: -2,
  /** 设备不存在（不在当前账号设备列表中） */
  NOT_FOUND: -3,
  /** 订阅失败 */
  SUBSCRIBE_FAILED: -4,
};
/**
 * 跨设备 wifi 对象，通过 crossDevice.getDeviceWifi() 获取。
 * @since 10122(11.12)
 */
export default class CrossDeviceWifi {
  /**
   * 设备 did
   * @since 10122(11.12)
   * @return {string}
   * @readonly
   */
  get deviceID() {
     return  ""
  }
  /**
   * 订阅跨设备的属性变化和事件，消息通过 CrossDeviceEvent.deviceReceivedMessages 接收。
   * 页面卸载时务必调用 remove()；插件退出时会自动取消全部跨设备订阅。
   * @since 10122(11.12)
   * @param {...string} propertyOrEventNames 要订阅的属性 / 事件，可传多个。
   *   属性写 prop.siid.piid，如 prop.2.1；事件写 event.siid.eiid，如 event.3.1
   * @returns {Promise<EventSubscription>}
   *   resolve：{ remove(): void, subscribeId: string }
   *   reject：{code, message}
   *     -1：参数非法（names 为空）
   *     -2：无权限订阅该设备
   *     -3：设备不存在
   *     -4：订阅失败
   * @example
   * const sub = await crossDevice.getDeviceWifi().subscribeMessages('prop.2.1', 'prop.3.1');
   * // 页面卸载时
   * sub.remove();
   */
  @report
  subscribeMessages(...propertyOrEventNames) {
     return Promise.resolve(null);
  }
}