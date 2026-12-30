/**
 * 常量定义文件
 */
// 子引用标识
export const SUB_REF = 'switch_setting';
// 报告相关常量
export const REPORT_KEYS = {
  BUTTON: 'button',
  DIALOG: 'dialog',
  ITEM: 'item',
  
  // 按钮名称
  EDIT_BUTTON: 'edit_button',
  REPLACE_DEVICE: 'replace_device',
  POWER_SWITCH: 'power_switch',
  OPERATION_MODE: 'operation_mode',
  RETURN_BUTTON: 'return_button',
  
  // 对话框名称
  CONTROL_TYPE_SELECT: 'controltype_select',
  POWER_SWITCH_CONFIRM: 'power_switch_comfrim_dialog',
  
  // 操作内容
  ON: 'on',
  OFF: 'off',
  
  // 按钮操作
  EXIT_BUTTON: 'exit_button',
  CONFIRM_BUTTON: 'confirm_button',
  CANCEL_BUTTON: 'cancel_button',
  // 电源开关确认弹窗的确认按钮，拼写以埋点文档为准
  COMFRIM_BUTTON: 'comfrim_button',
  
  // 类型选择
  COMMON_DEVICE: 'common_device',
  SMART_LIGHT: 'smart_light',
  SMART_SWITCH: 'smart_switch',
  MANUAL_SCENE: 'manual_scene',
  OTHER_SMART_DEVICE: 'other_smart_device',
};
// 控制类型弹窗内各类型的埋点 item_name，key 为 SWITCH_DEVICE_TYPE 的值，取值见埋点文档「开关设置页-弹窗内不同控制类型」
export const SWITCH_TYPE_REPORT_NAME = {
  COMMON_DEVICE: 'normal',
  SMART_LIGHT: 'light',
  SMART_SWITCH: 'switch',
  MANUAL_SCENE: 'manual_control',
  // 文案为「创建自动化」
  OTHER_SMART_DEVICE: 'create_automation',
};
// UI相关常量
export const UI_CONSTANTS = {
  TOAST_POSITION: 300,
  LOADING_TIMEOUT: 0,
};
// 错误消息
export const ERROR_MESSAGES = {
  SETTING_FAILED: 'setting_failed',
  TURN_OFF_LIGHT_OFFLINE: 'turn_off_light_offline',
};