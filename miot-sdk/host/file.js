/**
 * @export public
 * @doc_name 文件模块
 * @doc_index 4
 * @doc_directory host
 * @module miot/host/file
 * @description
 * 本地文件访问及处理服务
 * 注意插件文件处理皆处于插件沙盒目录下
 *
 * @example
 * //给定文件名后下载或者截图后被放到本地目录里, 在<Image/>等标签需要引用时, 使用{local:"filename"}的方式引入
 * const myfile = "testpicture.png"
 * Host.file.downloadFile("http://..../...png", myfile)
 * .then(res=>{
 *     const myimg = <Image source={{local:myfile}} ... />
 *     ...
 * })
 * .catch(err=>{...})
 *
 * ...
 * const myshotfile = "testshot.png"
 * Host.file.screenShot(myshotfile)
 * .then(res=>{
 *    const myshotpic = <Image source={{local:myshotfile}} ... />
 *    ...
 * });
 * ...
 */
import Device from "../device/BasicDevice";
import { report } from "../decorator/ReportDecorator";
import { PermissionsAndroid } from "react-native";
import Permission from "../service/permission";
import { processColor } from "react-native";
/**
 * 文件事件名集合
 * @namespace FileEvent
 */
export const FileEvent = {
  /**
     * 文件下载时的进度事件通知
     * @param filename  文件名
     * @param url       下载地址
     * @param totalBytes    下载总大小
     * @param downloadBytes 已下载文件大小
     */
  fileDownloadProgress: {
  },
  /**
   * 文件上传时的进度事件通知， 支持Host.file.uploadFile 和 Host.file.uploadFileToFDS 文件上传接口进度回调
   * @param uploadUrl       上传地址
   * @param totalBytes    上传总大小
   * @param uploadBytes 已上传文件大小
   */
  fileUploadProgress: {
  },
};
/**
 * 文件管理
 * @interface
 *
 */
class IFile {
  /**
   * 读取沙盒内文件列表, 返回文件的名称和文件的大小， 注意文件夹大小为：-1, 大小单位为B（字节）;
   * 从10047起，新增 modifyTime 字段：文件保存时的时间戳，单位秒
   * * @param {string} subFolder 读取沙盒文件夹下某子文件夹中文件内容，用于解压缩文件中带有文件夹，或者读取指定文件夹解压后的文件,标准path结构，不以'/'开头
   * @returns {Promise}
   * 成功时：[{name:'xxx', size: 'xxx' , 'modifyTime': xxx(文件保存时的时间戳，单位秒)}, {name:'xxx', size: 'xxx', 'modifyTime': xxx(文件保存时的时间戳，单位秒)}, ...]  数组的形式返回数组
   * 失败时：result: {"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.file.readFileList().then(res => {
   *  console.log('read fiel list:', res)
   * }).catch((isOk, result)=>{
   *   console.log(isOk, result)
   * });
   *
   * Host.file.readFileList('mysubfolder/aaa').then(res => {
   *  console.log('read fiel list:', res)
   * })
   */
  @report
  readFileList(subFolder = '') {
     return Promise.resolve([]);
  }
  /**
   * 判断文件是否存在
   * @param {string} fileName 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @returns {Promise<boolean>}
   * 成功时：直接返回true or false
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * let fileExist = await Host.file.isFileExists('fileName')
   * //or
   * Host.file.isFileExists('fileName').then(res => {
   * console.log('file exist at path:', res)
   * }).catch(err => {
   * // file name error or get file path with error
   * })
   */
  @report
  isFileExists(fileName) {
     return Promise.resolve(false)
  }
  /**
   * 读本地文件， 读取普通字符串， 与之对应的写文件为Host.file.writeFile(fileName, content)
   * @param {string} fileName - 文件名,可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @param {json} [opt={}] - 其他设置项
   * @returns {Promise<String>}
   * 成功时：直接返回文件内容
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.filereadFile('name').then(content =>{
   *  console.log('file content:', content)
   * })
   */
  @report
  readFile(fileName) {
     return Promise.resolve(null);
  }
  /**
   * 读本地文件， 通常用于读取蓝牙设备需要的文件数据
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @returns {Promise}
   * 成功时：直接返回文件内容
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.filereadFileToHexString('name').then(content =>{
   *  console.log('file content:', content)
   * })
   */
  @report
  readFileToHexString(fileName) {
     return Promise.resolve(null);
  }
  /**
   * 读文件，并转换为 Base64 编码
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @returns {Promise}
   * 成功时：直接返回文件内容
   * 失败时：{"code":xxx, "message":"xxx" }
   */
  @report
  readFileToBase64(fileName) {
     return Promise.resolve(null);
  }
  /**
   * 读取一定字节的文件，并转换为 Base64 编码
   * @since 10045
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @param {number} off - 在文件中读取数据的起始位置的偏移
   * @param {number} len - 读取的最大字节数
   * @returns {Promise}
   * 成功时：{content:"xxx",totalLength:xxx},
   * content为读取到的经过Base64编码后的文件内容，类型为string
   * totalLength为文件总长度，类型为number
   * 失败时：{"code":xxx, "message":"xxx" }
   */
  @report
  readFileSegmentToBase64(fileName, off, len) {
     return Promise.resolve(null);
  }
  /**
   * 写文件， 与之对应的读文件为Host.file.readFile(fileName)
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @param {string} utf8Content - 文件内容字符串
   * @returns {Promise}
   * 成功时：直接返回true
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.filewriteFile('name', 'content').then(_ =>{
   *  //写入成功
   *  console.log('write success')
   * })
   * ...
   *
   */
  @report
  writeFile(fileName, utf8Content) {
     return Promise.resolve(null);
  }
  /**
   * 写文件，输入为 Base64 编码的字符串， api内部会对字符串做 Base64 解码后存放到文件中
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @param {string} fileContent - 需要写入的文件内容
   * @returns {Promise}
   * 成功时：直接返回true
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.filewriteFileThroughBase64('name', 'base64').then(_ =>{
   *  //写入成功
   *  console.log('write success')
   * })
   * ...
   */
  @report
  writeFileThroughBase64(fileName, fileContent) {
     return Promise.resolve(null);
  }
  /**
   * 向已存在的文件追加内容, 通常是通过使用writeFile接口来写的文件
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @param {string} utf8Content - 文件内容字符串
   * @returns {Promise}
   * 成功时：直接返回true
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.fileappendFile('name', 'base64').then(_ =>{
   *  //写入成功
   *  console.log('write success')
   * })
   * ...
   */
  @report
  appendFile(fileName, utf8Content) {
     return Promise.resolve(null);
  }
  /**
   * 向已存在的文件追加内容，输入为 Base64 编码的字符串， api内部会对字符串做 Base64 解码后存放到文件中
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @param {string} fileContent - 需要写入的文件内容
   * @returns {Promise}
   * 成功时：直接返回true
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.fileappendFileThroughBase64('name', 'base64').then(_ =>{
   *  //写入成功
   *  console.log('write success')
   * })
   * ...
   *
   */
  @report
  appendFileThroughBase64(fileName, fileContent) {
     return Promise.resolve(null);
  }
  /**
   * 删除文件
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @returns {Promise}
   * 成功时：直接返回true
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.filedeleteFile('name').then(_ =>{
   *  console.log('delete success')
   * })
   * ...
   */
  @report
  deleteFile(fileName) {
     return Promise.resolve(null);
  }
  /**
   * 上传普通文件，需要申请权限使用
   * 获取用于上传FDS文件的obj_name以及用于上传的url
   * 访问接口：/home/genpresignedurl
   * @since 10004
   * @param {string} did 设备did
   * @param {string} suffix 文件后缀 例如 'mp3', 'txt'
   * @example
   *  let did = Device.deviceID;
      let suffix = "mp3";
      Host.file.generateObjNameAndUrlForFDSUpload(did, suffix).then(res => {
      if (res.hasOwnProperty(suffix) && res[suffix]) {
          let obj = res[suffix];
          let obj_name = obj.obj_name;
          let name = obj_name.substring(obj_name.length - 22)
          let content = "AC";
          let time = obj.time;
          this.file_obj_name = obj_name;
          console.log("pre upload", res)
          Host.file.writeFile(name, content).then(r => {
              let param = {
                  uploadUrl: obj.url,
                  method: obj.method,
                  headers: { "Content-Type": "" },
                  files: [{ filename: name }]
              }
              Host.file.uploadFileToFDS(param).then(rr => {
                  alert('上传成功' + JSON.stringify(rr))
                  console.log('upload file success', rr)
              }).catch(err => {
                  alert('上传失败' + JSON.stringify(err))
                  console.log('upload file failed', err)
              })
          }).catch(err => {
              alert('存储临时文件失败' + JSON.stringify(err))
              console.log("write file failed", err)
          })
      }
      })
   */
  @report
  generateObjNameAndUrlForFDSUpload(did, suffix) {
     return Promise.resolve(null);
  }
  /**
   * 上传普通文件，需要申请权限使用,V3版本
   * 获取用于上传FDS文件的obj_name以及用于上传的url
   * 访问接口：/v2/home/genpresignedurl_v3
   * @since 10056
   * @param {string} did 设备did
   * @param {string} suffix 文件后缀 例如 'mp3', 'txt'
   * @example
   * let did = Device.deviceID;
   * let suffix = "mp3";
   * *** Host.file.uploadFileToFDS(param) param = {headers: { "Content-Type": "application/octet-stream" }},上传FDS需要配置Content-Type
   * *** 如果是KS3 headers: { "Content-Type": "application/octet-stream", "X-Amz-Acl" : "private"}
   Host.file.generateObjNameAndUrlForFDSUploadV3(did, suffix).then(res => {
      if (res.hasOwnProperty(suffix) && res[suffix]) {
          let obj = res[suffix];
          let obj_name = obj.obj_name;
          let name = obj_name.substring(obj_name.length - 22)
          let content = "AC";
          let time = obj.time;
          this.file_obj_name = obj_name;
          console.log("pre upload", res)
          Host.file.writeFile(name, content).then(r => {
              let param = {
                  uploadUrl: obj.url,
                  method: obj.method,
                  headers: { "Content-Type": "application/octet-stream" },
                  files: [{ filename: name }]
              }
              Host.file.uploadFileToFDS(param).then(rr => {
                  alert('上传成功' + JSON.stringify(rr))
                  console.log('upload file success', rr)
              }).catch(err => {
                  alert('上传失败' + JSON.stringify(err))
                  console.log('upload file failed', err)
              })
          }).catch(err => {
              alert('存储临时文件失败' + JSON.stringify(err))
              console.log("write file failed", err)
          })
      }
      })
   * */
  @report
  generateObjNameAndUrlForFDSUploadV3(did, suffix) {
     return Promise.resolve(null);
  }
  /**
   * 上传日志文件。
   * 具体使用参考generateObjNameAndUrlForFDSUpload
   * @since 10011
   * @param {string} did
   * @param {string} suffix string or array<string>
   */
  @report
  generateObjNameAndUrlForLogFileFDSUpload(did, suffix) {
     return Promise.resolve(null);
  }
  /**
   * 获取FDS文件的信息，包含下载地址等信息
   *
   * 对于手动上传到fds的文件(没有genObjName ,在平台端直接上传的)，可直接设置成public，生成url。插件端需要用这个文件时，用通用下载接口下载此url即可。
   * getFDSFileInfoWithObjName,这个接口只是用来下载通过插件接口(Host.file.uploadFileToFDS)上传到FDS的文件
   *访问接口:/home/getfileurl
   * @since 10004
   * @param {string} obj_name generateObjNameAndUrlForFDSUpload 生成的 obj_name
   * @example
   *  let did = Device.deviceID;
      let suffix = "mp3";
      let file_obj_name = this.file_obj_name //从服务端获取或者本地获取,通过generateObjNameAndUrlForFDSUpload 生成
      if (file_obj_name) {
      Host.file.getFDSFileInfoWithObjName(file_obj_name).then(res => {
          console.log('getfileurl success', res)
          alert('获取成功' + JSON.stringify(res))
      }).catch(err => {
          console.log('getfileurl failed', err)
      })
      } else {
      alert("先上传文件")
      }
   */
  @report
  getFDSFileInfoWithObjName(obj_name) {
     return Promise.resolve(null);
  }
  /**
   * 获取FDS文件的信息，包含下载地址等信息 V3版本
   *
   * 对于手动上传到fds的文件(没有genObjName ,在平台端直接上传的)，可直接设置成public，生成url。插件端需要用这个文件时，用通用下载接口下载此url即可。
   * getFDSFileInfoWithObjNameV3,这个接口只是用来下载通过插件接口(Host.file.uploadFileToFDS)上传到FDS的文件
   * 访问接口:/v2/home/getfileurl_v3
   * @since 10056
   * @param {string} obj_name generateObjNameAndUrlForFDSUploadV3 生成的 obj_name
   * @example
   *  let did = Device.deviceID;
   let suffix = "mp3";
   let file_obj_name = this.file_obj_name //从服务端获取或者本地获取,generateObjNameAndUrlForFDSUploadV3 生成
   if (file_obj_name) {
      Host.file.getFDSFileInfoWithObjNameV3(file_obj_name).then(res => {
          console.log('getfileurl success', res)
          alert('获取成功' + JSON.stringify(res))
      }).catch(err => {
          console.log('getfileurl failed', err)
      })
      } else {
      alert("先上传文件")
      }
   */
  @report
  getFDSFileInfoWithObjNameV3(obj_name) {
     return Promise.resolve(null);
  }
  /**
   * @ typedef UploadParams - 参数字典
   * @ property {string} uploadUrl
   * @ property {'POST' | 'PUT'} method
   * @ property {{'Accept': 'application/json'}} headers
   * @ property {{}} fields
   * @ property {[{fileName: 'xxx'}]} files
   */
  /**
   * 上传文件
   * @param {UploadParams} params - 参数字典
   * @returns {Promise}
   * @example
   * import {Host} from 'miot'
   * ...
   * let params = {
   *  uploadUrl: 'http://127.0.0.1:3000',
   *  method: 'POST', // default 'POST',support 'POST' and 'PUT'
   *  headers: {
   *      'Accept': 'application/json',
   *  },
   *  fields: {
   *      'hello': 'world',
   *  },
   *  files: [
   *      {
   *          filename: 'fileName.png', // 必选， 只能上传插件sandbox里的文件
   *          range: {start: 10, length: 100} // 可选， since 10037， 从start开始读取lengt长度的文件，可选，不配置则表示文件从头到尾
   *          formdata: {name: 'name1.png', filename: 'customFileName.png'} // 可选， since 10038， 用于自定义formdata中的name和filename
   *      },
   *  ]
   * };
   * Host.file.uploadFile(params).then(res => {
   *  console.log('upload success with res:', res)
   * }).catch(err => {
   *  console.log('upload failed with err:', err)
   * })
   * ...
   */
  @report
  uploadFile(params) {
     return Promise.resolve(null);
  }
  /**
   * 上传文件到小米云FDS
   * @param {UploadParams} params - 参数字典
   * @returns {Promise}
   * @example
   * same as Host.file.uploadFile
   */
  @report
  uploadFileToFDS(params) {
     return Promise.resolve(null);
  }
  /**
   * @ typedef DownloadParams - 参数字典
   * @ property {string} taskID -  可选 since 10038 下载任务唯一标示, 如 MD5(url + timestamp)
   */
  /**
   * 下载文件到插件沙盒目录, 文件下载完成后才会回调，只支持下载单个文件
   * @param {string} url - 文件地址
   * @param {string} fileName - 存储到本地的文件名
   * @param {DownloadParams} params 参数字典 可选 since 10038
   * @returns {Promise}
   * 成功时：{header:{}, path:xxx, filename:xxx,status:xxx}
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * import {Host} from 'miot'
   * ...
   * Host.file.downloadFile('url', 'targetName').then(res =>{
   *  console.log('download success with res:', res)
   * }).catch(err => {
   *  console.log('download failed with err:', err)
   * })
   * ...
   */
  @report
  downloadFile(url, fileName, params = null) {
     return Promise.resolve(null);
  }
  /**
   * @since 10083
   * 注册字体
   * Android:
   * 注意！！！对于Android而言，必须保证fontFamily在还未被使用之前注册进来，否者即使注册了也会无效
   * 建议一进插件就注册，如果非要延时注册的话，请确保触发这个方法逻辑之前，插件从未尝试使用该fontFamily渲染过任何文字
   * 说明：
   * 在Android的RN中，字体是有缓存机制的，当一个插件需要使用的某个fontFamily首次被加载时，它会被存在一个Map中
   * key为fontFamily，value为它的字体对象
   * 这样在下次还要用到此字体时可以避免重复去磁盘中读取字体文件
   * 但是如果第一次使用这个字体时RN找不到这个字体，它就会使用系统默认的字体，同时也会把这个kv存入缓存，并且不会更新。
   * 而这个方法就是要在RN第一次去加载这个字体之前给它权限允许它去加载，否者当RN无权限加载时，它会使用系统默认字体，后续因为缓存已经生效，导致再调用这个方法也不会有任何效果了
   * (注意这个方法只是给予权限去加载，到了真正要渲染字体的时候第一步会判断有没有权限，第二步就会去字体文件夹下读字体文件，而如果字体文件不存在的话，也会加载失败，那么也会使用默认字体，
   * 所以这个方法必须保证fontFamily在还未被使用之前注册进来)
   *
   * iOS:
   * iOS是可以做到使用时注册的，而且iOS要求字体文件必须存在才能注册成功（Android没这要求，因为对于Android而言它只是给予权限的一个操作），所以在使用此方法时要判断系统类型。
   * @example
   * 请查看com.xiaomi.demo里的DownloadFontDemo.js文件
   * @param param
   * @param {string}param.fontFamily <Text>组件用到的fontFamily
   * 注册成功时
   * iOS返回
   * {code:0, data:{fontFamily:xxxx}} // iOS上应该在<Text>组件中传入这里面的fontFamily
   * 失败时：{"code":xxx, "message":"xxx" }
   * Android没有返回值
   */
  registerFontEnable(param) {
  }
  /**
   * @since 10083
   * 下载字体文件，下载过来的字体可以通过{@link Host.file.registerFontEnable}注册
   * 然后插件可以使用该字体，下载进度可以通过监听FileEvent.fileDownloadProgress事件实现
   * @param param
   * @param {string}param.url 下载链接，文件下载完成后才会回调，只支持下载单个文件
   * @param {string}param.fileName 字体文件名称，名字必须规范!!!
   * 1：必须以fontFamily命名
   * 2：后缀必须为.otf或者.ttf
   * 如：MiSansW-Light.otf
   * @param {string}param.taskID 任务ID，可选项，可用于cancelDownloadFile取消下载任务
   * @returns {Promise<Object>}
   * 返回的数据和downloadFile方法的返回值一致
   */
  @report
  downloadFontFile(param) {
     return Promise.resolve(null);
  }
  /**
   * @since 10083
   * 读取已下载了的字体列表
   * @param param 预留参数
   * @returns {Promise<Object>}
   * 成功返回
   *     [
   *       {
   *         name:xxx,
   *         size:xxx,
   *         modifyTime:xxxx
   *       }
   *     ]
   * 失败时返回
   * {
   *   code:-1,
   *   message:xxxx
   * }
   */
  @report
  readFontFileList(param = undefined) {
     return Promise.resolve(null);
  }
  /**
   * @since 10083
   * 删除下载了的字体文件
   * @param param
   * @param {string} param.fileName 字体文件名，跟下载时传入的名字一样
   * @returns {Promise<Object>}
   * 成功时返回:
   * "delete complete"
   * 失败时返回：{
   *   code:-1,
   *   message:xxxx
   * }
   */
  @report
  deleteFontFile(param) {
     return Promise.resolve(null);
  }
  /**
   * 取消指定的下载任务
   * @param {string} taskID - since 10038 下载任务的唯一ID， 与 downloadFile 传入的 taskID 一致
   * @returns {Promise}
   * 成功时：{code:0, data:{}}
   * 失败时：{code:-1, message:'xxx'}
   */
  cancelDownloadFile(taskID) {
     return Promise.resolve(null);
  }
  /**
   * 获取 base64 编码的数据长度
   * @param {string} base64Data - base64 编码的字符串
   * @returns {Promise}  返回具体的长度
   * @example
   * import {Host} from 'miot'
   * ...
   * let len = await Host.file.dataLengthOfBase64Data('data')
   * //or
   * Host.file.dataLengthOfBase64Data('data').then(len => console.log('len:', len))
   * ...
   */
  @report
  dataLengthOfBase64Data(base64Data) {
     return Promise.resolve(null);
  }
  /**
   * 获取一个data的子data（base64编码）
   * @param {string} base64Data - base64 编码的数据
   * @param {number} loc - 起始位置
   * @param {number} len - 长度
   * @returns {Promise}
   */
  @report
  subBase64DataOfBase64Data(base64Data, loc, len) {
     return Promise.resolve(null);
  }
  /**
   * 解压缩一个zip文件，解压缩后的文件会直接存储在插件存储空间的根目录下
   * @param {string} fileName - 文件名（插件存储空间内的文件）
   * * @param {string} desitinationPath - 目标解压缩文件夹，默认解压到当前文件夹，如果指定名称，压缩包内容会解压到指定文件夹
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：{"code":xxx, "message":"xxx" }
   */
  @report
  unzipFile(fileName, desitinationPath = '') {
     return Promise.resolve(null);
  }
  /**
   * 解压缩一个gzip文件为指定格式的字符串；文件首先被解压为一个字节数组，然后将字节数组转换为string(string可以是utf-8、base-64、16进制)
   * @since 10054
   * @param {json} params {
   *  fileName: 'cache/test.zip', //沙盒内的相对路径,必填
   *  charsetName:'[utf-8|base-64|hex-string|int-array]',//指定解压后的字符串的格式: utf-8表示将文件解压为utf-8格式的字符串；
   * base-64表示解压为base-64格式的字符串；hex-string表示解压为16进制字符串；int-array表示将解压后的数据以JSONArray(数组元素为int类型)的格式的字符串返回
   * charsetName可不传，不传默认为base-64
   * }
   * @returns {Promise<json>} 成功时返回：{code:0,data:'xxxxxxxxxxx'}
   * 失败时返回：
   * {code:-1,message:’${fileName} is not valid’}
   * {code:-2,message:’${fileName} is not exist‘}
   * {code:-3,message:’${fileName} is not a file}
   * {code:-4,message: 'unzipToString failed:internal error'}
   * @example
   * let params = {
   *  fileName: 'cache/test.zip',
   *  charsetName: 'base-64',
   * }
   * Host.file.ungzipFileToString(params).then(res=>{
   *  console.log("file content:",res);
   * }).catch(err=>{
   *  console.log("ungzipFileToString error:",err);
   * })
   */
   @report
  ungzipFileToString(params) {
     return Promise.resolve(null);
  }
  /**
   * 解压缩一个gz文件, 并以base64编码的形式直接返回给插件, 不做本地存储
   * @param {string} fileName - 文件名（插件存储空间内的文件）
   * @return {Promise}
   * 成功时：返回文件的内容
   * 失败时：{"code":xxx, "message":"xxx" }
   */
  @report
   ungzFile(fileName) {
      return Promise.resolve(null);
   }
  /**
  * 保存指定照片文件到系统相册
  * @param {string} fileName 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
  * @returns {Promise}
   * 成功时：返回true
   * 失败时：{"code":xxx, "message":"xxx" }
  * @example  参考com.xiaomi.demo Host-->PhotoDemo.js
  * import {Host} from 'miot'
  * ...
  * Host.file.saveImageToPhotosAlbum('name').then(_ =>{
  *  console.log('successful save to PhotosAlbum')
  * })
  * ...
  */
  @report
  saveImageToPhotosAlbum(fileName) {
     return Promise.resolve(false)
  }
  /**
   * 保存指定文件到系统相册
   * @since 10037
   * @param {string} fileName 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
  */
  @report
  saveFileToPhotosAlbum(fileName) {
     return Promise.resolve(false)
  }
  /**
   * 生成水印图片
   * @since 10110
   * @param {string} dirName 图片所在相册路径
   * @param {string} saveFilePath 存储位置filePath filePath必须是带 Host.file.storageBasePath前缀的path，native端会校验这个路径合法性。 
   * @param {json} watermarkParams 水印参数信息
   * {
   *  "deviceID": "1170922735", //设备id
   *  "deviceName": "小米摄像机4", //设备名称
   *  "hasWatermark": false, //图片是否有水印
   *  "watermarkInfo": "23mm f/1.6 1/100s ISO 64", //水印文案
   *  "watermarkTemplate": 1, //水印模板，默认为1,1带icon的模块，2为不带Icon的模块
   *  "extraInfo": { //水印额外信息，json，内部参数可自定义
   *     "fnum": 18,
   *     "iso": 500, 
   *     "shutter": 4,
   *  }
   * }
   * 成功时：返回true
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   *  {"code":-3, "message":"path is ilegal or file not exist" }
   *  {"code":-5, "message":"filepath cannot convert to a image, please check" }
   *  {"code":-100, "message":"failed to save image" }
   *  {"code":-101, "message":"failed to create album" }
   *  {"code":-102, "message":"Invalid URL format" }
   * @returns {Promise}
   */
  @report
  generateImageWithWatermarkParams(dirName, saveFilePath, watermarkParams) {
     return Promise.resolve(false)
  }
  /**
   * 保存指定图片文件到以did命名的相册中
   * 该方法会在系统相册中创建一个以did[-customDirName]命名的相册（如果不存在），并将图片保存在其中
   * @since 10037
   * @param {string} fileName 图片在沙盒中的文件名
   * @param {string} customDirName 自定义相册名称，默认为null，since 10042
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id， since 10082
   * @param {json} watermarkParams 水印信息，默认为null， since 10110
   * {
   *  "deviceID": "1170922735", //设备id
   *  "deviceName": "小米摄像机4", //设备名称
   *  "hasWatermark": false, //图片是否有水印
   *  "watermarkInfo": "23mm f/1.6 1/100s ISO 64", //水印文案
   *  "watermarkTemplate": 1, //水印模板，默认为1,1带icon的模块，2为不带Icon的模块
   *  "extraInfo": { //水印额外信息，json，内部参数可自定义
   *     "fnum": 18,
   *     "iso": 500, 
   *     "shutter": 4,
   *  }
   * }
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   *  {"code":-3, "message":"path is ilegal or file not exist" }
   *  {"code":-5, "message":"filepath cannot convert to a image, please check" }
   *  {"code":-100, "message":"failed to save image" }
   *  {"code":-101, "message":"failed to create album" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  saveImageToPhotosDidAlbum(fileName, customDirName = null, deviceID = undefined, watermarkParams = null) {
     return Promise.resolve(false)
  }
  /**
   * 保存指定图片文件到以did命名的相册中，返回系统相册中的路径
   * 该方法会在系统相册中创建一个以did[-customDirName]命名的相册（如果不存在），并将图片保存在其中
   * @since 10096
   * @param {string} fileName 图片在沙盒中的文件名
   * @param {string} customDirName 自定义相册名称，默认为null，since 10042
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id， since 10082
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   *  {"code":-3, "message":"path is ilegal or file not exist" }
   *  {"code":-5, "message":"filepath cannot convert to a image, please check" }
   *  {"code":-100, "message":"failed to save image" }
   *  {"code":-101, "message":"failed to create album" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  saveImageToPhotosDidAlbumV2(fileName, customDirName = null, deviceID = undefined) {
     return Promise.resolve(false)
  }
  /**
   * 保存指定照片文件到以did命名的相册中
   * 该方法会在系统相册中创建一个以did命名的相册（如果不存在），并将视频保存在其中
   * @since 10037
   * @param {string} fileName
   * @param {string} customDirName 自定义相册名称，默认为null, since 10042
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id， since 10082
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   *  {"code":-3, "message":"path is ilegal or file not exist" }
   *  {"code":-4, "message":"filepath cannot seek to be video file" }
   *  {"code":-6, "message":"file cannot save to album as a video" }
   *  {"code":-100, "message":"failed to save video" }
   *  {"code":-101, "message":"failed to create album" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  saveVideoToPhotosDidAlbum(fileName, customDirName = null, deviceID = undefined) {
     return Promise.resolve(false)
  }
  /**
   * 保存指定照片文件到以did命名的相册中，返回系统相册中的路径
   * 该方法会在系统相册中创建一个以did命名的相册（如果不存在），并将视频保存在其中
   * @since 10096
   * @param {string} fileName
   * @param {string} customDirName 自定义相册名称，默认为null, since 10042
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id， since 10082
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   *  {"code":-3, "message":"path is ilegal or file not exist" }
   *  {"code":-4, "message":"filepath cannot seek to be video file" }
   *  {"code":-6, "message":"file cannot save to album as a video" }
   *  {"code":-100, "message":"failed to save video" }
   *  {"code":-101, "message":"failed to create album" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  saveVideoToPhotosDidAlbumV2(fileName, customDirName = null, deviceID = undefined) {
     return Promise.resolve(false)
  }
    /**
   * 拼接视频文件
   * @since 10095
   * @param {string} firstVideoPath
   * @param {string} secondVideoPath
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"merge success", "fileName": "mergeVideo-11111.mp4" }
   * 失败时：code < 0
   *  {"code":xx, "message":"merge failure" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   * ios 端建议使用 mergeVideosUseHarewareAccelerate。兼容不同尺寸视频合并
   */
    @report
  mergeVideos(firstVideoPath, secondVideoPath, deviceID = undefined) {
     return Promise.resolve(false)
  }
  /**
   * 拼接视频文件，iOS only
   * @since 10108
   * @param {string} firstVideoPath
   * @param {string} secondVideoPath
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"merge success", "fileName": "mergeVideo-11111.mp4" }
   * 失败时：code < 0
   *  {"code":xx, "message":"merge failure" }
   * @remarks
   * 使用硬件合并视频 逐步替代mergeVideos:videoFilePath:did:callback:在视频宽高比不一致时
   * 竖直合并：合并视频宽度取决于较宽的视频，较窄的原视频等比拉伸
   * 水平合并：合并视频高度取决于较高的视频，较短的原视频等比拉伸
   */
    @report
    mergeVideosUseHarewareAccelerate(firstPath, secondPath, deviceID = undefined) {
      if (!isIOS) {
        return Promise.reject({ "code": -1, "message": "mergeVideosUseHarewareAccelerate is only support ios" });
      }
       return Promise.resolve(false)
    }
    /**
      * 拼接视频文件(支持拼接格式dir：1:上下，2:左右、黑边space)
      * @since 10111 iOS only
      * @param {string} firstVideoPath
      * @param {string} secondVideoPath
      * @param {object} params direction: {1:上下，2:左右}
      * @param {string} deviceID 指定的deviceID，不传默认使用本设备id
      * @param {string} callbackEvent 拼接进度回调事件名
      * @returns {Promise}
      * 成功时：
      *   {"code": 0, "message":"merge success", "fileName": "mergeVideo-11111.mp4" }
      * 失败时：code < 0
      *  {"code":xx, "message":"merge failure" }
      * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
      */
    @report
    mergeVideosUseHarewareAccelerateV2(firstPath, secondPath, params = {}, deviceID = undefined, callbackEvent) {
       return Promise.resolve(false)
    }
    /**
     * 拼接视频文件：iOS only
     * @since 10108 【原生待验证】
     * 使用硬件合并视频 逐步替代mergeVideos:videoFilePath:did:callback:
     * 
     * @param {string} firstVideoPath
     * @param {string} secondVideoPath
     * @param {string} deviceID 指定的deviceID，不传默认使用本设备id
     * @returns {Promise}
     * 成功时：
     *   {"code": 0, "message":"merge success", "fileName": "mergeVideo-11111.mp4" }
     * 失败时：code < 0
     *  {"code":xx, "message":"merge failure" }
     * @remarks
     * 使用ffmpeg合并视频
     * 在视频宽高比不一致时
     * 竖直合并：合并视频宽度取决于较宽的视频，较窄的原视频等比拉伸
     * 水平合并：合并视频高度取决于较高的视频，较短的原视频等比拉伸
    */
    @report
    mergeVideosWithFFmpeg(firstPath, secondPath, deviceID = undefined) {
      if (!isIOS) {
        return Promise.reject({ "code": -1, "message": "mergeVideosWithFFmpeg is only support ios" });
      }
      return new Promise((resolve, reject) => {
        let did = deviceID || Device.deviceID;
        if (did == null || did == '') {
          reject({ "code": -1, "message": "did cannot be empty" });
          return;
        }
         return Promise.resolve(false)
    }
   
    /**
   * 拼接图片文件
   * @since 10095
   * @param {string} firstImagePath
   * @param {string} secondImagePath
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"merge success", "fileName": "mergeImage-11111.png" }
   * 失败时：code < 0
   *  {"code":xx, "message":"merge failure" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
      @report
    mergeImages(firstImagePath, secondImagePath, deviceID = undefined) {
       return Promise.resolve(false)
    }
  /**
   * 拼接视频文件(支持拼接格式dir：1:上下，2:左右、黑边space)
   * @since 10102
   * @param {string} firstVideoPath
   * @param {string} secondVideoPath
   * @param {object} params direction: {1:上下，2:左右}
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id
   * @param {string} callbackEvent 拼接进度回调事件名
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"merge success", "fileName": "mergeVideo-11111.mp4" }
   * 失败时：code < 0
   *  {"code":xx, "message":"merge failure" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
      mergeVideosV2(firstVideoPath, secondVideoPath, params = {}, deviceID = undefined, callbackEvent) {
         return Promise.resolve(false)
      }
  /**
   * 时间拼接 Preroll 预录视频与 Normal 正式视频（Preroll 在前、Normal 在后），输出一段连续可播放的 MP4。
   * 双摄场景下画面上下拼接：阶段一为主摄 preroll 与副摄填位图，阶段二为主摄与副摄正式视频；
   * 副摄填位图由副摄正式视频首帧经模糊并叠加蒙层生成。
   * 区别于 mergeVideosV2 的空间拼接（画面并排），本接口为时间拼接（时间轴首尾相接）。
   * @since 10121（11.11）
   * @param {string} prerollFileName 主摄预录视频文件名（沙盒目录下的文件名，非完整路径）
   * @param {string} normalFileName 主摄正式视频文件名（沙盒目录下的文件名，非完整路径），最终音频取自该视频
   * @param {string} normalSubFileName 副摄正式视频文件名，音频不输出；其首帧用于生成副摄填位图
   * @param {string} mengCengFileName 蒙层图片文件名，按目标尺寸等比覆盖并居中裁剪
   * @param {string} outputFileName 输出文件名（由插件决定并传入，原生以此作为拼接成品的文件名；插件即使中途关闭，也可凭此名定位成品）
   * @param {string} deviceID 指定的 deviceID，不传默认使用本设备 id
   * @param {number} fpsNum 正式视频帧率分子（如 1428）
   * @param {number} fpsDen 正式视频帧率分母（如 100，即 14.28fps）
   * @param {string} taskId 任务标识，由插件传入；与 did 组合成 did_taskId 唯一定位任务，用于取消
   * @param {object} params 预埋扩展参数，当前版本暂不使用
   * @param {string} callbackEvent 拼接进度回调事件名；不传/为空则不回调进度
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"concat success", "data": "concatVideo-11111.mp4" }
   * 失败时：code < 0
   *  {"code":xx, "message":"concat failure" }
   */
  @report
  concatPrerollAndNormalMedia(prerollFileName, normalFileName, normalSubFileName, mengCengFileName, outputFileName, deviceID = undefined, fpsNum, fpsDen, taskId, params = {}, callbackEvent) {
     return Promise.resolve(false)
  }
  /**
   * 取消正在进行的 Preroll 时间拼接任务
   * @since 10121（11.11）
   * @param {string} deviceID 设备 id，与拼接时传入的一致
   * @param {string} taskId 任务标识，与拼接时传入的一致
   * @param {object} params 预埋扩展参数，当前版本暂不使用
   * @returns {Promise}
   * 成功时：{"code": 0, "message":"cancelled"}
   * 失败时：{"code": -1, "message":"task not found or already completed"}
   */
  @report
  cancelConcatPrerollAndNormalMedia(deviceID = undefined, taskId, params = {}) {
     return Promise.resolve(false)
  }
  /**
   * 双视频上下拼接，适用于无 preroll 的场景（主副摄正式视频直接拼接、直播录制结束后拼接等）。
   * 区别于 mergeVideos：本接口支持 taskId 取消、进度事件，且输出路径由插件传入。
   * 两路视频按较短时长输出，音频取第一路并按同一时长截取。
   * @since 10121（11.11）
   * @param {string} inputFilePath1 第一路视频路径，作为上方画面与最终音频来源
   * @param {string} inputFilePath2 第二路视频路径，作为下方画面，其音频不输出
   * @param {string} outputPath 输出视频路径，由插件决定并传入
   * @param {string} deviceID 指定的 deviceID，不传默认使用本设备 id
   * @param {string} taskId 任务标识，由插件传入；与 did 组合成 did_taskId 唯一定位任务，用于取消
   * @param {object} params 预埋扩展参数，当前版本暂不使用
   * @param {string} callbackEvent 拼接进度回调事件名；不传/为空则不回调进度
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"merge success" }，成品即传入的 outputPath
   * 失败时：code < 0
   *  {"code":xx, "message":"merge failure" }
   */
  @report
  mergeVideosNew(inputFilePath1, inputFilePath2, outputPath, deviceID = undefined, taskId, params = {}, callbackEvent) {
     return Promise.resolve(false)
  }
  /**
   * 取消正在进行的 mergeVideosNew 双视频拼接任务，同时清理未完成的输出文件与进度回调
   * @since 10121（11.11）
   * @param {string} deviceID 设备 id，与拼接时传入的一致
   * @param {string} taskId 任务标识，与拼接时传入的一致
   * @param {object} params 预埋扩展参数，当前版本暂不使用
   * @returns {Promise}
   * 成功时：{"code": 0, "message":"cancelled"}
   * 失败时：{"code": -1, "message":"task not found or already completed"}
   */
  @report
  cancelMergeVideosNew(deviceID = undefined, taskId, params = {}) {
     return Promise.resolve(false)
  }
  /**
   * 将一张图片与一段文字合成为一张新图片：图片在上、文字在下，图文整体在画布内竖直居中，
   * 图片与文字各自水平居中。图片宽于画布时按画布宽度等比缩小（只缩不放），文字超出最大宽度时自动换行。
   * @since 10121（11.11）
   * @param {string} imageFileName 原图文件名（沙盒目录下的文件名，非完整路径），绘制在合成图上方
   * @param {string} text 绘制在图片下方的文字；不传/为空串则只输出图片
   * @param {string} outputFileName 输出文件名，由插件决定并传入；合成图为 PNG 格式，画布背景透明
   * @param {string} deviceID 指定的 deviceID，不传默认使用本设备 id
   * @param {number} canvasWidth 画布宽度（pt）；传 0 按内容自适应，等于图片宽度
   * @param {number} canvasHeight 画布高度（pt）；传 0 按内容自适应，等于图片高度 + spacing + 文字高度；高于内容时图文整体竖直居中，低于内容时上下两端被裁切
   * @param {number} fontSize 文字字号（pt），使用系统字体；传 0 默认 14
   * @param {string} textColor 文字颜色，如 '#FFFFFF'、'red'；不传默认黑色
   * @param {number} spacing 图片与文字的垂直间距（pt）；无文字时不生效
   * @param {number} textMaxWidth 文字最大宽度（pt），超出自动换行；传 0 默认等于画布宽度，不应大于画布宽度
   * @param {object} params 预埋扩展参数，当前版本暂不使用
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"merge success", "data": "snapshot_with_text.png" }
   * 失败时：code < 0
   *  {"code":xx, "message":"merge failure" }
   */
  @report
  mergeImageAndText(imageFileName, text, outputFileName, deviceID = undefined, canvasWidth, canvasHeight, fontSize, textColor, spacing, textMaxWidth, params = {}) {
     return Promise.resolve(false)
  }
  /**
   * 拼接图片文件(支持拼接格式dir：1:上下，2:左右、黑边space)
   * @since 10102
   * @param {string} firstImagePath
   * @param {string} secondImagePath
   * @param {object} params directtion 1:上下，2:左右 {dir=1, space=2}
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id
   * @returns {Promise}
   * 成功时：
   *   {"code": 0, "message":"merge success", "fileName": "mergeImage-11111.png" }
   * 失败时：code < 0
   *  {"code":xx, "message":"merge failure" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  mergeImagesV2(firstImagePath, secondImagePath, params = {}, deviceID = undefined) {
     return Promise.resolve(false)
  }
  /**
   * 从did命名的相册中 通过url获取视频文件的filepath
   * @since 10037
   * @param {string} url
   * @param {string} customDirName 自定义相册名称，默认为null, since 10042
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id， since 10082
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   *  {"code":-3, "message":"url cannot be empty" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  fetchLocalVideoFilePathFromDidAlbumByUrl(url, customDirName = null, deviceID = undefined) {
     return Promise.resolve(false)
  }
  /**
   * 通过图片相册URL获取图片是否有水印
   * 如果不存在该相册，返回空数组
   * @since 10110
   * @param {string} url 相册url, 通过getAllSourceFromPhotosDidAlbum这类相册资源方法获取
   * @returns {Promise}
   * 成功则返回水印信息，有水印信息如下，可能为空
   * {
   *  "deviceID": "1170922735", //设备id
   *  "deviceName": "小米摄像机4", //设备名称
   *  "hasWatermark": false, //图片是否有水印
   *  "watermarkInfo": "23mm f/1.6 1/100s ISO 64", //水印文案
   *  "watermarkTemplate": 1, //水印模板，默认为1,1带icon的模块，2为不带Icon的模块
   *  "extraInfo": { //水印额外信息，json，内部参数可自定义
   *     "fnum": 18,
   *     "iso": 500, 
   *     "shutter": 4,
   *  }
   * }
   * @example
   */
  @report
  getWatermarkInfoFromAssetWithUrl(url) {
     return Promise.resolve(false)
  }
  /**
   * 获取指定以did命名的相册中所有的图片和视频
   * 如果不存在该相册，返回空数组
   * @since 10037
   * @param {string} customDirName 自定义相册名称，默认为null, since 10042
   * @param {string} deviceID 指定的deviceID，不传默认使用本设备id， since 10081
   * @returns {Promise}
   * 成功时：{"code":0, "data":[] }
   *      返回图片和视频信息
   *          ios 返回 图片scheme协议 miotph:// 视频scheme miotvideo://
   *          android 返回图片和视频文件的fileurl
   *      每个图片信息包含key
   *      {'url':<'miotph://XXXXXX'(ios) 'file://XXXXXX' (android)>,
   *      'mediaType' : <number>, // 0 : unknowntype, 1: image, 2:video, 3: audio(10037暂不支持)
   *      'pixelWidth' :<number>, // width信息，0 代表unknown
   *      'pixelHeight' :<number>, // height 0 代表unknown
   *      'creationDate' :<number>, // 创建时间信息，unix时间戳
   *      'modificationDate' : <number>, // 修改时间信息， unix时间戳
   *      'duration' : <number>, // 持续时间 信息 图片文件返回0  单位ms 10042之前ios返回的是秒，安卓返回的是ms 在10042 之后ios修正为ms
   *      'uti' : <string>, // 资源类型 since 10050 参考 https://zh.wikipedia.org/wiki/%E7%BB%9F%E4%B8%80%E7%B1%BB%E5%9E%8B%E6%A0%87%E8%AF%86
   *      }
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  getAllSourceFromPhotosDidAlbum(customDirName = null, deviceID = undefined) {
     return Promise.resolve(false)
  }
  /**
   * 在相册中通过url 删除指定的assets
   * @since 10037
   * @param {array} urls
   * @returns {Promise}
   * 成功时：返回true
   * 失败时：
   *  {"code":-401, "message":"access to photo library denied" }
   *  {"code":-1, "message":"did cannot be empty" }
   *  {"code":-2, "message":"did cannot be empty" }
   *  {"code":-3, "message":"urls cannot be parsed to a Array or it is empty" }
   *  {"code":-100, "message":"delete assets failed" }
   * @example 参考com.xiaomi.demo Host-->PhotoDemo.js
   */
  @report
  deleteAssetsFromAlbumByUrls(urls) {
     return Promise.resolve(false)
  }
  /**
   * 屏幕全屏截图
   * @param {string} imageName - 图片名称，png,
   * @return {Promise<string>} - 截图成功回调函数返回存储图片的绝对路径，加载图片时直接使用即可
   * 成功时：返回图片的路径
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * <Image source={{local:imageName, scale:PixelRatio.get()}} />
   *
   */
  @report
  screenShot(imageName) {
     return Promise.resolve("...");
  }
  /**
   * 自定义范围的屏幕截图
   * @param {string} imageName - 图片名称，png
   * @param {{l:int, t:int, w:int, h:int}} rect - 截屏范围
   * @return {Promise<string>} -  截图成功 返回图片地址
   * 成功时：返回图片的路径
   * 失败时：{"code":xxx, "message":"xxx" }
   *
   */
  @report
  screenShotInRect(imageName, rect) {
     return Promise.resolve("...");
  }
  /**
   * 长截屏，用来截scrollView，会把超出屏幕的部分也截到
   * @param {number} viewRef - scrollView的引用
   * @param {string} imageName - 图片名称，png
   * @returns {Promise<string>}
   * 成功时：返回图片的路径
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   *  var findNodeHandle = require('findNodeHandle');
   *  var myScrollView = findNodeHandle(this.refs.myScrollView);
   *  Host.file.longScreenShot(myScrollView, 'test2.png').then(imagePath=>{
   *      console.log(imagePath);
   *  });
   */
  @report
  longScreenShot(viewRef, imageName) {
     return Promise.resolve(null);
  }
  /**
   * 将任意 View 离屏渲染成 PNG（普通 View 也支持，保留透明通道）。
   * 用离屏渲染而非屏幕抓取，解决 longScreenShot 对非 ScrollView 的 View 返回失败的问题。
   * @param {number} viewRef - view 的引用（findNodeHandle 获取），目标 View 需设置 collapsable={false}
   * @param {string} outputFileName - 输出文件名，由插件决定，PNG 格式，无 .png 后缀（不区分大小写）会自动补齐；存入当前设备（did）对应的插件存储目录，同名覆盖
   * @param {string} deviceID - 指定的 deviceID，不传默认使用本设备 id（取 Device.deviceID）；当前仅参与 did 校验，输出目录按原生当前插件设备隔离
   * @param {object} params - 预埋扩展参数，当前版本暂不使用，传 {} 即可
   * @returns {Promise<string>}
   * 成功时：返回图片的绝对路径
   * 失败时：{"code":xxx, "message":"xxx" }
   *   -1 参数非法：viewRef 不是正整数（含 null / undefined），或 outputFileName 为空，或 did 为空（未传 deviceID 且 Device.deviceID 也为空）
   *   -2 按 viewRef 找不到 View（viewRef 有值但未命中，目标 View 需设置 collapsable={false}）
   *   -3 View 尺寸为 0（未布局）
   *   -4 View 尺寸超过上限（约一屏，600 万像素）或内存不足
   *   -5 保存路径不合法
   *   -6 渲染失败（位图分配失败）
   *   -7 PNG 编码失败
   *   -8 写文件失败
   * @since 10122（11.12）
   * @example
   * const findNodeHandle = require('findNodeHandle');
   * const viewRef = findNodeHandle(this.refs.myView);
   * Host.file.convertViewToImage(viewRef, 'myView.png', Device.deviceID, {}).then(imagePath => {
   *     console.log(imagePath);
   * });
   */
  @report
  convertViewToImage(viewRef, outputFileName, deviceID = undefined, params = {}) {
     return Promise.resolve(null);
  }
  /**
   * 高德地图截屏
   * @param {number} viewRef - MAMapView(MHMapView的父类)的引用
   * @param {string} imageName - 图片名称，自动添加后缀png
   * @return {Promise}
   * 成功时：返回图片的路径
   * 失败时：{"code":xxx, "message":"xxx" }
   * @example
   * const findNodeHandle = require('findNodeHandle');
   * const myMapViewRef = findNodeHandle(this.refs.myMapView);
   * const imageName = 'mapToShare.png';
   * let imageToShow = null;
   * Host.file.amapScreenShot(myMapViewRef, imageName).then(() => {
   *    imageToShow = <Image source={{local:imageName}}>
   *    console.log("ok");
   * });
   */
  @report
  amapScreenShot(viewRef, imageName) {
     return Promise.resolve("...");
  }
  /**
   * 获取图片指定点的色值, 传空数组将返回所有点的色值
   * @param {string} imagePath - 图片文件路径
   * @param {Array<{x:int,y:int}>} points - 位置数组
   * @returns {Promise}
   */
  @report
  getRGBAValueFromImageAtPath(imagePath, points) {
     return Promise.resolve(null);
  }
  /**
   * 沙盒路径
   */
  get storageBasePath() {
  }
  /**
   * 创建目录
   * @since 10042
   * @param {json} params {dirPath:‘xxx’,//本地路径如：dir0,/dir0/dir1
   *                       recursive: [true/false],//是否递归创建目录。如果为 true，则创建该目录和该目录下的所有子目录
   *                      }
   * @returns {Promise<json>} 成功时：{code:0,message:'success'},
   *              失败时可能的返回值有：{code:-1,message:'directory name is not valid'},
   *                                {code:-2,message:'file ${dirPath} already exist'},
   *                                {code:-3,message:'parent directory is not exist:${dirPath}'},
   *                                {code:-4,message:'permission denied,cannot access dir:${dirPath}'},
   * @example
   * let params ={
   *  dirPath: 'dir0/dir1',
   *  recursive: true,
   * };
   * Host.file.mkdir(params)
   *      .then(res=>{alert(JSON.stringify(res))})
   *      .catch(err=>{alert(JSON.stringify(err))})
   */
  @report
  mkdir(params) {
  }
  /**
   * 搜索文件（只在Android可使用）
   * @since 10052
   * @param {json} params {
   *     mimeTypes:[],//需要搜索的文件类型
   *     pageSize: xxx,//分页大小,number类型(如100)；如果需要分页，pageSize必须大于0，不传或者传0表示不分页
   *     pageNum: xxx,//分页编号,number类型(如0,1,2...)，pageSize大于0时有效
   * }
   * mimeType的可选值如下：
   * ["application/pdf",//pdf
    "application/msword",//word
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",//docx
    "application/vnd.ms-excel",//xls,xlt
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",//xlsx
    "application/vnd.ms-powerpoint",//ppt,pot,pps
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",//pptx
    "text/text",//text
    "text/html",//html
    "text/xml",//xml
    "image/jpeg",]
    @returns {Promise<json>} 返回值：
    成功时：{ code:0,
      data:[{
        relativePath:'相对路径',
        name:'文件名',
        url:'文件地址'
        size: xxx//'文件大小',
        modifacationDate:xxxxx,//上次修改时间
        }]
    }
    失败时：{
      code:-xxx,
      message:'xxxxx'
    }
    @example
    let params = {
      mimeTypes: ["application/pdf", // pdf
        "application/msword", // word
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // docx
        "application/vnd.ms-excel", // xls,xlt
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // xlsx
        "application/vnd.ms-powerpoint", // ppt,pot,pps
        "application/vnd.openxmlformats-officedocument.presentationml.presentation", // pptx
      ],
      pageSize: 2,
      pageNo: 0
    };
    Host.file.queryFile(params).then((res) => {
      alert(JSON.stringify(res));
    }).catch((err) => {
      alert(JSON.stringify(err));
    });
   */
  @report
  queryFile(params) {
     return Promise.resolve(null);
  }
  /**
    * 将 utf8Content 转成 PDF 文件
    * @since 10054
    * @param {string} utf8Content  需要被转换的文本内容
    * @param {string} filename  存储为的文件名，与 isFileExists 相同
    * @param {json} params 样式参数
    * @param {string} params.color 文本颜色 如 '#FFF', 'red'
    * @param {number} params.fontSize 字体大小
    * @param {object} params.pageSize 页面大小 如 {width: 200, height:100}
    * @param {string} params.marginHorizontal 水平边距
    * @param {string} params.marginVertical 竖直边距
    * @returns {Promise<Object>}
    *   成功时: {code:0, data: filepath} 绝对路径，可直接用于展示
    *   失败时: {
    *          code:100xx,     // 错误码，非0数字
    *          message:""      // 错误信息
    *        }
    */
  @report
  writePdfFile(utf8Content, filename, params) {
     return Promise.resolve(null);
  }
  /**
   * 将PDF指定页转换为图片
   * @since 10052
   * @param {json} params {
   *   srcPath:'xxxxx',//pdf文件路径
   *   imageDir:'xxxx',//转换后的图片保存目录（目录名，不含文件名）
   *   pageIndex: xx(如：1),//需要将PDF的那一页转换为图片，从0开始
   *   password:'xxxxx',//PDF密码，如果没有加密传空即可
   *   highQuality: true/false,//是否需要高质量图片:如果为true图片格式为ARGB_8888,反之为RGB565;高质量图片会占用更多的内存和磁盘
   * }
   * @returns {Promise<json>} 成功时返回如下：
   * {
   *   code:0,
   *   data:{
   *           imageName: 'xxxxx',//图片名称，imageDir +'/' + imageName即为图片的路径
   *        }
   * }
   * 失败是返回如下：
   * {code:-1,message:'invalid srcPath or imageDir'}
   * {code:-2,message:'no permission to access source file'}
   * {code:-3,message:'password required or incorrect password'}
   * {code:-4,message:'out of memory,set highQuality=false can reduce memory cost'}
   * {code:-5,message:'genarate image failed'}
   * {code:-6,message:'write image failed'}
   * {code:-7,message:'invalid input params pageIndex'}
   *
   * @example
   * let params = {
      mimeTypes: ["application/pdf", // pdf
      ],
      pageSize: 1,
      pageNo: 0
    };
    Host.file.queryFile(params).then((res) => {
      if(res && res.data){
        let pdf_params ={
          srcPath:res.data[0].url,
          imageDir: 'pdf_image',
          pageIndex: 0,
          password:'',
          highQuality:false,
        }
        Host.file.pdfToImage(pdf_params).then(res=>{
          alert(JSON.stringify(res));
        }).catch(res=>{
          alert(JSON.stringify(res));
        })
      }
    }).catch((err) => {
      alert(JSON.stringify(err));
    });
   */
  @report
  pdfToImage(params) {
     return Promise.resolve(null);
  }
  /**
    * 读PDF文件信息
    * @since 10052
    * @param {json} params {
    *   srcPath:'xxxxx',//pdf文件路径
    *   password:'xxxxx',//PDF密码，如果没有加密传空即可
    * }
    * @returns {Promise<json>} 成功时返回如下：
    * {
    *   code:0,
    *   data:{
    *           pageCount: xxx(如：30),//PDF的总页数
    *        }
    * }
    * 失败是返回如下：
    * {code:-1,message:'invalid srcPath or imageDir'}
    * {code:-2,message:'no permission to access source file'}
    * {code:-3,message:'password required or incorrect password'}
    *
    * @example
    * Host.file.queryFile(params).then((res) => {
      if(res && res.data){
        let pdf_params ={
          srcPath:res.data[0].url,
          password:'',
        }
        Host.file.readPdfMetaData(pdf_params).then(res=>{
          alert(JSON.stringify(res));
        }).catch(res=>{
          alert(JSON.stringify(res));
        })
      }
    }).catch((err) => {
      alert(JSON.stringify(err));
    });
    */
  @report
  readPdfMetaData(params) {
     return Promise.resolve(null);
  }
  /**
   * 复制文件
   * since 10048
   * @param {json} params {
   *  srcPath:'xxxxx',//源文件文件路径
   *  dstPath:'xxxx', //目标文件路径：dstDir不为空时，可以传相对路径；dstDir不为空时，这里传文件名
   *  dstDir:'xxx',//目标文件保存路径父目录，沙盒内复制文件时传空即可；如果是往沙盒外复制，dstDiir传目标文件的父目录(不能为空)
   * }
   * @returns {Promise<json>} 成功时：{code:0,message:success}
   *          失败时：{code:-1,message:'invalid srcPath or dstPath'}
   *                {code:-2,message:'file ${dstPath} already exist'}
   *                {code:-3,message:'file not found,xxx'}
   *                {code:-4,message:'copy file error,xxx'}
   *                {code:-5,message:'copy file error,detail: create file error'}
   * @example
   * 沙盒内复制
   * let copy_params={
      srcPath:'test.pdf',
      dstPath:'test_copy.pdf',
    }
    Host.file.copyFile(copy_params).then((res) => {
      alert(JSON.stringify(res));
      Host.file.readFileList('').then(res=>{
        alert(JSON.stringify(res))
      })
    }).catch((res) => {
      alert(JSON.stringify(res));
    });
    * 沙盒外复制
    * let copy_params={
      srcPath:'test.pdf',
      dstPath:'test_copy.pdf',
      dstDir:'content://xxxxxxx'
    }
    Host.file.copyFile(copy_params).then((res) => {
      alert(JSON.stringify(res));
      Host.file.readFileList('').then(res=>{
        alert(JSON.stringify(res))
      })
    }).catch((res) => {
      alert(JSON.stringify(res));
    });
   */
  @report
  copyFile(params) {
     return Promise.resolve(null);
  }
  /**
   * 获取当前磁盘的可用空间和总存储空间
   * since 10048
   * @returns {Promise<json>} 返回当前磁盘的可用空间和总存储空间：{code: 0 ,data: { totalSpace: 123456, freeSpace: 23456} }，
   * 其中totalSpace：总存储空间；freeSpace：剩余可用空间；单位都字节(byte)
   *
   * @example
   * Host.file.getStorageInfo().then(res=>{
   *  alert(JSON.stringify(res))
   * }).catch(err=>{
   *  alert(JSON.stringify(err));
   * });
   */
  @report
  getStorageInfo() {
     return Promise.resolve(null);
  }
  /**
     * 获取指定目录的占用空间 目录必须在插件沙盒或者是插件沙盒子目录
     * 参数 folderName 为 '' 时获取插件沙盒目录
     * 获取子目录需要传递相对路径，sdk会自动对目录做拼接
     * since 10062
     * @returns {Promise<json>} 返回目录必须在插件沙盒或者是插件沙盒子目录占用的存储空间：{code: 0 ,data: { size: 123456} }，
     * 单位都字节(byte)
     *
     * @example
     * // 参数 folderName 为 '' 时获取插件沙盒目录
     * Host.file.readFolderSize('folder').then(res=>{
     *  alert(JSON.stringify(res))
     * }).catch(err=>{
     *  alert(JSON.stringify(err));
     * });
     */
     @report
  readFolderSize(folderName) {
     return Promise.resolve(null);
  }
  /**
   * 裁剪图片
   * since 10054
   * @returns{Promise<string>} 成功时返回裁剪后的图片路径，失败返回 {code:-1,message:'xxx'}
   * @param {string} targetFileName 裁剪后生成的文件的文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.jpg'
   * @param {string} sourceFilename 要裁剪的源图片名
   * @param {Object} params: 裁剪参数
   * @param {Object} params.offset: 裁剪图像的左上角坐标，在原始图像的坐标空间中指定. e.g :{x:0,y:0} type int
   * @param {Object} params.size: 裁切后的图像的尺寸，在原始图像的坐标空间中指定. e.g :{width:400,height:400} type int
   * @param {Object} params.displaySize: 将裁切后的图像缩放到指定大小(Optional).  e.g :{width:200,height:200} type int
   */
  @report
     cropImage(targetFileName, sourceFilename, params) {
        return Promise.resolve(null);
     }
  /**
   * 获取文件的信息
   * @since 10067
   * @param {string} fileName - 文件名, 可以是多重文件夹嵌套文件， e.g 'path/path2/filename.txt'
   * @param {string} type - 文件类型,区分micloud_file_create或其它
   * @returns {Promise}
   * 成功时：返回文件信息
   * 失败时：{"code":xxx, "message":"xxx" }
   */
  @report
  readFileInfo(fileName, type) {
     return Promise.resolve(null);
  }
  /**
   * 生成二维码并保存到插件路径
   * @since 10103
   * @param {object} params 
   * @param {string} params.qrStr: 二维码数据
   * @param {int} params.size: 二维码宽度 int 只穿宽度就行 二维码默认正方形
   * @returns {Promise}
   * 成功时: {code:0, data: "xxxxx"} 绝对路径filePath
   * 失败时：{"code":xxx, "message":"xxx" }
   */
  @report
  generateQRCodeAndSave(params) {
     return Promise.resolve(null);
  }
}
const FileInstance = new IFile();
export default FileInstance;