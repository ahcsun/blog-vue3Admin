import dayjs from "dayjs";
import { reactive, readonly } from "@vue/reactivity";
import { get } from "lodash";
import util from "@/libs/util.js";

// 创建默认的相应数据
const state = reactive({
    // 错误日志
    // + 日志条目的属性
    //   - message 必须 日志信息
    //   - type 非必须 类型 success | warning | info(默认) | danger
    //   - time 必须 日志记录时间
    //   - meta 非必须 其它携带信息
    log: [],
});

export const logState = readonly(state);

/**
 * @description 返回现存 log (all) 的条数
 * @param {*} state vuex state
 */
function length() {
  return state.log.length;
}

/**
 * @description 返回现存 log (error) 的条数
 * @param {*} state vuex state
 */
function lengthError() {
  return state.log.filter((log) => log.type === "danger").length;
}

/**
 * @description 添加日志
 * @param {Object} state vuex state
 * @param {Object} log data
 */
function push(log) {
  state.log.push(log);
}
/**
 * @description 清空日志
 * @param {Object} state vuex state
 */
function clean() {
  // store 赋值
  state.log = [];
}

export const logStore = {
  length,
  lengthError,
  clean,
  push
};
