import cookies from './util.cookies.js'
import db from './util.db.js'

const util = {
  cookies,
  db
}

/**
 * @description 更新标题
 * @param {String} title 标题
 */
util.title = function (titleText) {
  const processTitle = import.meta.env.VITE_APP_TITLE || 'HcAdmin'
  window.document.title = `${processTitle}${titleText ? ` | ${titleText}` : ''}`
}

/**
 * @description 打开新页面
 * @param {String} url 地址
 */
util.open = function (url) {
  var a = document.createElement('a')
  a.setAttribute('href', url)
  a.setAttribute('target', '_blank')
  a.setAttribute('id', 'hcadmin-link-temp')
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(document.getElementById('hcadmin-link-temp'))
}

//得到地址中的域名
util.getDomainName = function(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '').split('.')[0]
  } catch {
    return url.match(/(?:www\.)?([^\.]+)\./)?.[1] || null
  }
}

/**
 * 格式化时间
 * @param {*} fmt
 * @param {*} date
 * @returns
 */
util.dateFormat = (fmt, date) => {
	let ret
	const opt = {
		'Y+': date.getFullYear().toString(), // 年
		'm+': (date.getMonth() + 1).toString(), // 月
		'd+': date.getDate().toString(), // 日
		'H+': date.getHours().toString(), // 时
		'M+': date.getMinutes().toString(), // 分
		'S+': date.getSeconds().toString(), // 秒
		// 有其他格式化字符需求可以继续添加，必须转化成字符串
	}
	for (let k in opt) {
		ret = new RegExp('(' + k + ')').exec(fmt)
		if (ret) {
			fmt = fmt.replace(ret[1], ret[1].length == 1 ? opt[k] : opt[k].padStart(ret[1].length, '0'))
		}
	}
	return fmt
}

util.formatTime = (value, pattern) => {
  if (!value) {
    return "";
  }
  var reg = /\d{12,13}/;
  var t = reg.exec(value)[0];
  var NewDtime = new Date(parseInt(t));
  return dayjs(NewDtime).format(pattern);
}

// 本地时间格式化：用 getFullYear 等本地方法，绝不 toISOString
util.formatDateTime = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

util.extend = (target, source) => {
  for (var key in source) {
    if (!target.hasOwnProperty(key)) {
      target[key] = source[key];
    }
  }
  return target;
}

util.keepDecimal = (num, n) => {
  var n = n || 2;
  var f = parseFloat(num);
  if (isNaN(f)) {
    return false;
  }
  f = Math.round(num * Math.pow(10, n)) / Math.pow(10, n); // n 幂   
  var s = f.toString();
  var rs = s.indexOf('.');
  //判定如果是整数，增加小数点再补0
  if (rs < 0) {
    rs = s.length;
    s += '.';
  }
  while (s.length <= rs + n) {
    s += '0';
  }
  return s;
}

//数字每三位加逗号
util.thousands = (num) => {
  var str = num.toString();
  var reg = str.indexOf(".") > -1 ? /(\d)(?=(\d{3})+\.)/g : /(\d)(?=(?:\d{3})+$)/g;
  return str.replace(reg, "$1,");
}

//将节点数据转化为平面对象
util.flattenTree = (nodes, pid = null) => {
  var result = [];
  for (const node of nodes) {
    // 1. 创建新节点，排除 `children` 属性，添加 `pid`
    const { children, ...newNode } = node;
    result.push({ ...newNode, pid });

    // 2. 如果当前节点有子节点，则递归处理子节点
    if (children && children.length > 0) {
      // 3. 将子节点的扁平化结果合并到当前结果中
      const childNodes = util.flattenTree(children, node.id || node.meta.menuId);
      result = result.concat(childNodes);
    }
  }
  return result;
}

//将字符串 /str /str/a 转成 str, str-a
util.transformPath = (path) => {
  return path
    .replace(/^\//, '') // 移除开头的斜杠
    .replace(/\//g, '-') // 将斜杠替换为横杠
    .toLowerCase(); // 转为小写（可选）
}

window.transformPath = util.transformPath
export default util