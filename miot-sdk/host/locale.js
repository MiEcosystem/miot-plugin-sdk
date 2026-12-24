/**
 * @export public
 * @doc_name 本地化模块
 * @doc_index 5
 * @doc_directory host
 * @module miot/host/locale
 * @description host 的本地信息, 包括语言，时区和地理位置
 * @example
 * import {Host} from 'miot'
 * ...
 * let language = Host.locale.language
 * let timeZone = Host.locale.timeZone
 * if (language === 'zh') ...
 * ...
 *
 */
import { report } from "../decorator/ReportDecorator";
import Permission from '../service/permission';
import Device from "../device/BasicDevice";
import Location from "../system/location";
import AndroidModules from "../native/android";
import IosModules from "../native/ios";
const modules = isAndroid ? AndroidModules : IosModules;
/**
 * 本地化
 * @interface
 *
 */
class ILocale {
  /**
   * 获取米家 APP 语言
   * @type {string}
   */
  get language() {
    return language;
  }
  /**
   * 获取系统语言
   * @type {string}
   */
  get systemLanguage() {
  }
  /**
   * 获取时区
   * @type {string}
   */
  get timeZone() {
  }
  /**
   * 是否是24小时制计时格式
   * @type {boolean}
   */
  get is24HourTime() {
  }
  /**
   * 获取手机地理位置信息
   * @returns {Promise<object>}{
   * country
   * province
   * city
   * district(区域)
   * street
   * address
   * latitude(纬度)
   * longitude(经度)
   * citycode(城市编码)
   * adcode(区域编码)
   * }
   * @deprecated Use {@System.location.getLocation} 建议使用System.location.getLocation
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.locale.getLocation().then(res => {
   *  console.log('get location: ', res)
   * })
   */
  @report
  getLocation() {
     return Promise.resolve(null);
  }
  /**
   * 获取手机的时区信息
   * @since 10024
   * @returns {Promise}
   * @example
   * Host.locale.getSystemTimeZone().then...
   * result = {"timeZone":"Asia/Shanghai"}
   */
  @report
  getSystemTimeZone() {
     return Promise.resolve(null);
  }
  /**
   * 获取手机系统设置时区差，仅Android设备需要该方法，iOS设备建议使用new Date().getTimezoneOffset()
   *
   * @since 10062
   * @returns {Promise} 成功进入then，失败进入catch
   * code : 0代表接口调用成功 res {"code": 0, "data": {"timeZoneOffset": 28800000}}
   * iOS调用该接口返回{ "code": -1, "message": 'iOS not support' }
   @example
   *
   * ...
   * Host.locale.getSystemTimeZoneOffset().then((res) => {
   *   let offset = res['data']['timeZoneOffset'];
   *   console.log("offset", offset);
   * }).catch((error) => {
   *    console.log("error", error);
   * });
   */
  @report
  getSystemTimeZoneOffset() {
  }
  /**
   * 通过经纬度坐标获取地理位置信息，返回详细地址以及POIS信息
   *
   * @since 10062
   * @returns {Promise} 成功进入then，失败进入catch
   * code : 0代表接口调用成功 res {"code": 0, "data": {"address": "湖北省武汉市洪山区九峰街道东湖国家自主创新示范区公共服务中心3号楼中国光谷", "pois": "东湖国家自主创新示范区公共服务中心3号楼"}}
   * 失败返回{ "code": -1, "message": 'get address failed' }
   * 参数 latitude ，longitude分别为经纬度坐标值
   @example
   *
   * ...
   * let params = {
   *    latitude: 30.491,
   *    longitude: 114.50,
   *    coordType : 6,
   * }
   * 参数说明
   *    @param latitude纬度坐标
   *    @param longitude 经度坐标
   *    @param coordType 坐标系类型，不传默认是高德坐标系
   *           坐标系对应关系:
   *           0-BAIDU
   *           1-MAPBAR
   *           2-MAPABC
   *           3-SOSOMAP
   *           4-ALIYUN
   *           5-GOOGLE
   *           6-GPS
   * Host.locale.getAddressByCoordinate(params).then((res) => {
   *   let address = res['data']['address'];
   *   let pois = res['data']['pois'];
   *   console.log("address: ", address , “ , pois:" , pois );
   * }).catch((error) => {
   *    console.log("error", error);
   * });
   */
  @report
  getAddressByCoordinate(params) {
  }
  /**
   * 通过谷歌地图 placeId 获取经纬度
   * @since 10122（米家 11.12）
   *
   * @param {object} param
   * @param {string} param.placeId 必传。谷歌地图地点 ID
   * @param {string} param.apiKey 必传。谷歌地图 apiKey
   *
   * @returns {Promise<object>} 结果通过 resolve 返回，成功和失败都 resolve，用 error 字段区分：
   * - latitude {number} 纬度
   * - longitude {number} 经度
   * - error {object} 出错时返回，正常时没有该字段
   *   - code {number} 错误码。-1：apiKey 为空；-2：其他错误（placeId 为空或无效、网络失败、谷歌服务返回错误等）
   *   - message {string} 错误说明
   *
   * 成功示例：
   * {
   *   "latitude": 35.6585805,
   *   "longitude": 139.7454329
   * }
   *
   * 失败示例：
   * {
   *   "error": { "code": -1, "message": "apiKey is required" }
   * }
   *
   * @example
   * import { Host } from 'miot';
   *
   * Host.locale.getLocationByPlaceId({ placeId: 'ChIJ...', apiKey: 'your-api-key' }).then((res) => {
   *   if (res.error) {
   *     console.log('获取失败', res.error.code, res.error.message);
   *     return;
   *   }
   *   console.log('经纬度', res.latitude, res.longitude);
   * });
   */
  @report
  getLocationByPlaceId(param) {
  }
}
const LocaleInstance = new ILocale();
export default LocaleInstance;