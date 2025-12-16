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

util.formatTime = (value) => {
  if (!value) {
    return "";
  }
  var t = value.slice(7, 20);
  var NewDtime = new Date(parseInt(t));
  return dayjs(NewDtime).format("YYYY-M-D HH:mm");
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

export default util