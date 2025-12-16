const createAuto = ({ func, errMsg }) => (...args) => args.length !== func.length ? (value) => (func.apply(null, [...args, value]) ? undefined : new Error(errMsg.apply(null, args))) : func.apply(null, args);

// const createAuto = ({ func, errMsg }) => {
//   return (...args) => {
//     if (args.length !== func.length) {
//        return (value) => {
//         if (func.apply(null, [...args, value])) {
//           return undefined;
//         } else {
//           return new Error(errMsg.apply(null, args));
//         }
//        }
//     } else {
//       return func.apply(null, args)
//     }
//   }
// }

/**
 *这个表单校验方法可以完全替代element的原生表单校验，提供了三个选项，支持传入自定义方法
 * @param empty 设置该字段是否允许为空，默认不允许
 * @param fns   设置该字段的校验方法
 * @param custom 普通校验方法无法校验的时候，设置自定义方法，等同于{trigger: 'change',validator: custom}
 */
export function formValidate({ empty = false, fns, custom }) {
  if (custom) {
    return {
      trigger: 'change',
      validator: custom, // custom: (rule, value, callback) => {}
    }
  } else if (!empty) {
    return [
      {
        required: true,
        message: '字段不能为空',
        trigger: ['change', 'blur'],
      },
      {
        trigger: ['change', 'blur'], //empty默认false，默认校验字段不允许为空，fns是传入的校验函数
        validator: (rule, value, callback) => {
          if (fns) {
            for (const func of fns) {
              //遍历校验函数对字段的校验
              const result = func(value) //将输入的值value传入校验函数func
              if (result !== undefined) {
                //如果校验结果不为undefined说明有错误信息
                callback(result) //返回错误信息
                return //退出函数，校验结束
              }
            } //如果遍历一轮下来，校验函数都没有返回错误信息，说明全部校验成功
          }
          callback() //执行校验成功的回调
        },
      },
    ]
  } else
    return {
      trigger: ['change', 'blur'], //empty默认false，默认校验字段不允许为空，fns是传入的校验函数
      validator: (rule, value, callback) => {
        if (value == '' || value == undefined) {
          //value为空时
          if (empty) {
            //如果允许为空
            callback() //执行校验成功的回调
            return //退出函数
          } else {
            //如果不允许为空
            callback(new Error(i18n.global.t('字段不能为空')))
            return
          }
        }
        if (fns) {
          for (const func of fns) {
            //遍历校验函数对字段的校验
            const result = func(value) //将输入的值value传入校验函数func
            if (result !== undefined) {
              //如果校验结果不为undefined说明有错误信息
              callback(result) //返回错误信息
              return //退出函数，校验结束
            }
          } //如果遍历一轮下来，校验函数都没有返回错误信息，说明全部校验成功
        }
        callback() //执行校验成功的回调
      },
    }
}


/**
 * 判断 item 是否存在数组里面 存在返回false,不存在返回true
 */
export const itemInArr = createAuto({
	func: (arr, errMsg, value) => {
		for (let i = 0; i < arr.length; ++i) {
			if (value == arr[i]) {
				//存在的话返回false
				return false
			}
		}
		//不存在返回true
		return true
	},
	errMsg: (arr, errMsg) => `${errMsg}`,
})


// 数字范围
export const validateStrNumRange = createAuto({
	func: (min, max, val) => {
		if (/(^[0-9]\d*$)/.test(val) && typeof parseInt(val) == 'number' && parseInt(val) >= min && parseInt(val) <= max) {
			return true;
		} else {
			return false;
		}
	},
	errMsg: (min, max) => {
		// return `数值在${min}-${max}之间`
		return `数值在${min}-${max}之间`;
	},
})

// 是否是数字类型
export const isNumber = createAuto({
	func: (val) => {
		var pattern3 = new RegExp('^[0-9]*$')
		if (pattern3.test(val)) {
			return true
		} else {
			return false
		}
	},
	errMsg: () => {
		return '只能输入数字类型'
	},
})

/**
 * 邮箱
 * @param {*} s
 */
export function isEmail(s) {
  return /^([a-zA-Z0-9._-])+@([a-zA-Z0-9_-])+((.[a-zA-Z0-9_-]{2,3}){1,2})$/.test(s)
}

/**
 * 手机号码
 * @param {*} s
 */
export function isMobile(s) {
  return /^1[0-9]{10}$/.test(s)
}

/**
 * 电话号码
 * @param {*} s
 */
export function isPhone(s) {
  return /^([0-9]{3,4}-)?[0-9]{7,8}$/.test(s)
}

/**
 * URL地址
 * @param {*} str
 */
export function isURL(str) {
  if (!str) return false;
  try {
    new URL(str);
    return true;
  } catch {
    return /^(https?:\/\/|\/\/)/.test(str);
  }
}
