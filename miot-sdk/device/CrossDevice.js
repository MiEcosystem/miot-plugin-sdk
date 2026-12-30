/**
 * @export public
 * @doc_name 跨设备模块
 * @doc_index 3
 * @doc_directory device
 * @module miot/device
 * @description
 * 跨设备对象 CrossDevice，代表插件当前设备以外的一台同账号设备（自有 / 家人共享 / 被分享），通过 Device.getCrossDevice(did) 获取。
 * 不继承 BasicDevice，只包含已开放的跨设备能力；成员命名与 Device 一致，实现独立维护。后续新增跨设备能力在本类中添加。
 * 当前设备请继续使用 Device。
 * @example
 * import { Device, CrossDeviceEvent, Service } from 'miot';
 *
 * const crossDevice = await Device.getCrossDevice(did);
 * console.log(crossDevice.name, crossDevice.isOnline);
 *
 * // 先挂监听，再订阅
 * const listener = CrossDeviceEvent.deviceReceivedMessages.addListener((device, messages) => {
 *   if (device.deviceID !== did) return;
 *   if (messages.has('prop.2.1')) console.log('开关', messages.get('prop.2.1'));
 * });
 * const sub = await crossDevice.getDeviceWifi().subscribeMessages('prop.2.1');
 *
 * // 控制子设备：Service.spec 的 params 中 did 填目标设备 did
 * Service.spec.setPropertiesValue([{ did, siid: 2, piid: 1, value: true }]);
 *
 * // 页面卸载时
 * sub.remove();
 * listener.remove();
 * @since 10122(11.12)
 */
/**
 * 跨设备对象，代表插件当前设备以外的一台同账号设备。
 * @since 10122(11.12)
 */
export class CrossDevice {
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
   * 设备 model
   * @since 10122(11.12)
   * @return {string}
   * @readonly
   */
  get model() {
     return  ""
  }
  /**
   * 设备名称
   * @since 10122(11.12)
   * @return {string}
   * @readonly
   */
  get name() {
     return  ""
  }
  /**
   * 设备图标
   * @since 10122(11.12)
   * @return {string}
   * @readonly
   */
  get iconURL() {
     return  ""
  }
  /**
   * 是否在线（获取对象时的状态）。实时在线状态请订阅 event.dev_online / event.dev_offline
   * @since 10122(11.12)
   * @return {boolean}
   * @readonly
   */
  get isOnline() {
     return  false
  }
  /**
   * mac 地址，蓝牙设备可能为空字符串
   * @since 10122(11.12)
   * @return {string}
   * @readonly
   */
  get mac() {
     return  ""
  }
  /**
   * 当前账户对设备的权限等级，含义与 Device.permitLevel 一致
   * @since 10122(11.12)
   * @return {number}
   * @readonly
   */
  get permitLevel() {
     return  0
  }
  /**
   * 是否自有设备
   * @since 10122(11.12)
   * @return {boolean}
   * @readonly
   */
  get isOwner() {
     return  false
  }
  /**
   * 是否被分享的设备（家人共享的设备返回 false）
   * @since 10122(11.12)
   * @return {boolean}
   * @readonly
   */
  get isShared() {
     return false
  }
  /**
   * 固件版本
   * @since 10122(11.12)
   * @return {string}
   * @readonly
   */
  get lastVersion() {
     return  ""
  }
  /**
   * 扩展字段
   * @since 10122(11.12)
   * @return {object}
   * @readonly
   */
  get extra() {
     return  {}
  }
  /**
   * 获取跨设备的 wifi 对象，用于订阅属性 / 事件。同一个跨设备对象多次调用返回同一个对象。
   * @since 10122(11.12)
   * @returns {CrossDeviceWifi}
   */
  getDeviceWifi() {
     return CrossDeviceWifi
  }
  /**
   * 获取设备 SN，读取设备 spec 属性 device-information / serial-no（与「更多设备信息」页的设备SN一致）。
   * 取到后缓存在对象上，后续调用直接返回缓存值。
   * @since 10122(11.12)
   * @returns {Promise<string>}
   *      resolve：SN 字符串；设备 spec 未定义该属性，或读取成功但值为空时 resolve ''
   *      reject：{code, message}
   *        - 读取属性返回错误码（code 非 0）：code 为设备 / 云端返回的原始错误码，如 -704220043（属性值非法）
   *        - 获取设备 spec 失败：code 为 -3（CrossDeviceErrorCode.NOT_FOUND）
   *        - 网络请求失败：code 沿用 RPC 返回的错误码
   * @example
   * const sn = await crossDevice.getSN();
   */
  getSN() {
     return Promise.resolve('');
  }
}