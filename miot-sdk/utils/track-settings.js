import Service from "../Service";
import Device from "../device/BasicDevice";
import Package from "../Package";
/**
 * 设置页条目埋点（插件通过 Settings 的 extraOptions.trackParams 开启）
 * 未传 trackParams 或缺少 ref 时不上报，保证对未接入的插件无影响
 * @param {string} eventName 事件名，click / expose
 * @param {Object} trackParams 插件传入的页面参数，至少包含 ref，可含 sub_ref
 * @param {Object} params 元素参数，如 item_type / item_name / item_content
 */
export default function trackSettingItem(eventName, trackParams, params) {
  const { ref, sub_ref } = trackParams || {};
  if (!ref) {
    return;
  }
  Service.smarthome.reportEventRefChannel(eventName, {
    did: Device.deviceID,
    device_model: Device.model,
    belong_tag: 'plugin',
    plugin_form: 0,
    package_id: Package.packageID,
    package_name: Package.packageName,
    plugin_id: Package.pluginID,
    plugin_version: Package.version,
    // iOS 不会补 sub_ref，需显式传
    ref,
    sub_ref: sub_ref || ref,
    ...params,
  });
}