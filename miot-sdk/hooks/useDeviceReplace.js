import { useState, useEffect } from 'react';
import native from '../native';
import Device from '../device/BasicDevice';
// 设备替换：是否展示入口、打开哪个页面都由原生设备替换模块决定，SDK 只做转发。
// 原生方法：iOS MHPluginSDK / Android MIOTHost 的 isDeviceReplaceVisible、openDeviceReplacePage，
// 入参 {did}，回调 (ok, result)，只回调一次。旧版 App 没有这两个方法时，入口不展示。
function hasNativeMethod(name) {
  return typeof native.MIOTHost?.[name] === 'function';
}
/**
 * 查询是否展示设备替换入口
 * @param {string} did 默认当前插件设备
 * @returns {Promise<boolean>} 仅 (true, {visible: true}) 时为 true，其余情况（含失败）一律 false
 */
export function isDeviceReplaceVisible(did = Device.deviceID) {
  return new Promise((resolve) => {
    if (!did || !hasNativeMethod('isDeviceReplaceVisible')) {
      resolve(false);
      return;
    }
    try {
      native.MIOTHost.isDeviceReplaceVisible({ did }, (ok, result) => {
        resolve(!!(ok && result?.visible));
      });
    } catch (e) {
      resolve(false);
    }
  });
}
/**
 * 打开设备替换流程（进度页或选设备页）。resolve 只表示页面已打开，不代表替换完成
 * @param {string} did 默认当前插件设备
 * @returns {Promise<object>} 失败时 reject {code, message}
 */
export function openDeviceReplacePage(did = Device.deviceID) {
  return new Promise((resolve, reject) => {
    if (!hasNativeMethod('openDeviceReplacePage')) {
      reject({ code: -1, message: 'openDeviceReplacePage not supported' });
      return;
    }
    try {
      native.MIOTHost.openDeviceReplacePage({ did }, (ok, result) => {
        if (ok) {
          resolve(result || {});
        } else {
          reject(result);
        }
      });
    } catch (e) {
      reject({ code: -1, message: e?.message || String(e) });
    }
  });
}
export default function useDeviceReplaceVisible(did = Device.deviceID) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let mounted = true;
    isDeviceReplaceVisible(did).then((v) => {
      if (mounted) {
        setVisible(v);
      }
    });
    return () => {
      mounted = false;
    };
  }, [did]);
  return visible;
}