<a name="module_miot/device"></a>

## miot/device
跨设备 wifi 对象，通过 crossDevice.getDeviceWifi() 获取，用于订阅插件当前设备以外的同账号设备的属性 / 事件。
与当前设备的 IDeviceWifi 完全独立：不继承、不调用 WifiDevice，原生侧使用独立模块 MIOTCrossDevice。

**Export**: public  
**Doc_name**: 跨设备 wifi 模块  
**Doc_index**: 4  
**Doc_directory**: device  
**Since**: 10122(11.12)  

* [miot/device](#module_miot/device)
    * [module.exports](#exp_module_miot/device--module.exports) ⏏
        * _instance_
            * [.deviceID](#module_miot/device--module.exports+deviceID) ⇒ <code>string</code>
            * [.subscribeMessages(...propertyOrEventNames)](#module_miot/device--module.exports+subscribeMessages) ⇒ <code>[ &#x27;Promise&#x27; ].&lt;EventSubscription&gt;</code>
        * _static_
            * [.CrossDeviceErrorCode](#module_miot/device--module.exports.CrossDeviceErrorCode)
            * [._isActiveCrossSubscribeId()](#module_miot/device--module.exports._isActiveCrossSubscribeId)
            * [._isCrossDeviceSupported()](#module_miot/device--module.exports._isCrossDeviceSupported)
            * [._makeCrossDeviceError()](#module_miot/device--module.exports._makeCrossDeviceError)
        * _inner_
            * [~activeSubscribeIds](#module_miot/device--module.exports..activeSubscribeIds)


* * *

<a name="exp_module_miot/device--module.exports"></a>

### module.exports ⏏
跨设备 wifi 对象，通过 crossDevice.getDeviceWifi() 获取。

**Kind**: Exported class  
**Since**: 10122(11.12)  

* * *

<a name="module_miot/device--module.exports+deviceID"></a>

#### module.exports.deviceID ⇒ <code>string</code>
设备 did

**Kind**: instance property of [<code>module.exports</code>](#exp_module_miot/device--module.exports)  
**Read only**: true  
**Since**: 10122(11.12)  

* * *

<a name="module_miot/device--module.exports+subscribeMessages"></a>

#### module.exports.subscribeMessages(...propertyOrEventNames) ⇒ <code>[ &#x27;Promise&#x27; ].&lt;EventSubscription&gt;</code>
订阅跨设备的属性变化和事件，消息通过 CrossDeviceEvent.deviceReceivedMessages 接收。
页面卸载时务必调用 remove()；插件退出时会自动取消全部跨设备订阅。

**Kind**: instance method of [<code>module.exports</code>](#exp_module_miot/device--module.exports)  
**Returns**: <code>[ &#x27;Promise&#x27; ].&lt;EventSubscription&gt;</code> - resolve：{ remove(): void, subscribeId: string }
  reject：{code, message}
    -1：参数非法（names 为空）
    -2：无权限订阅该设备
    -3：设备不存在
    -4：订阅失败  
**Since**: 10122(11.12)  

| Param | Type | Description |
| --- | --- | --- |
| ...propertyOrEventNames | <code>string</code> | 要订阅的属性 / 事件，可传多个。   属性写 prop.siid.piid，如 prop.2.1；事件写 event.siid.eiid，如 event.3.1 |

**Example**  
```js
const sub = await crossDevice.getDeviceWifi().subscribeMessages('prop.2.1', 'prop.3.1');
// 页面卸载时
sub.remove();
```

* * *

<a name="module_miot/device--module.exports.CrossDeviceErrorCode"></a>

#### module.exports.CrossDeviceErrorCode
跨设备错误码

**Kind**: static constant of [<code>module.exports</code>](#exp_module_miot/device--module.exports)  
**Since**: 10122(11.12)  

* * *

<a name="module_miot/device--module.exports._isActiveCrossSubscribeId"></a>

#### module.exports.\_isActiveCrossSubscribeId()
**Kind**: static method of [<code>module.exports</code>](#exp_module_miot/device--module.exports)  
**Hide**: 判断 subscribeId 是否仍有效，供 CrossDeviceEvent 过滤推送  

* * *

<a name="module_miot/device--module.exports._isCrossDeviceSupported"></a>

#### module.exports.\_isCrossDeviceSupported()
**Kind**: static method of [<code>module.exports</code>](#exp_module_miot/device--module.exports)  
**Hide**: 原生模块是否可用。老版本 App 没有 MIOTCrossDevice 模块  

* * *

<a name="module_miot/device--module.exports._makeCrossDeviceError"></a>

#### module.exports.\_makeCrossDeviceError()
**Kind**: static method of [<code>module.exports</code>](#exp_module_miot/device--module.exports)  
**Hide**: 把原生返回的错误统一成 {code, message}  

* * *

<a name="module_miot/device--module.exports..activeSubscribeIds"></a>

#### module.exports~activeSubscribeIds
当前有效的跨设备订阅 id。
remove() 之后的推送在 CrossDeviceEvent 中会被丢弃。

**Kind**: inner constant of [<code>module.exports</code>](#exp_module_miot/device--module.exports)  

* * *

