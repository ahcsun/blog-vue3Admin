import { ElMessage } from "element-plus";
import request from "@/plugins/axios/index.js";
import { ref, nextTick } from "vue";

export default class TableUtilRef {
  constructor({ fns = {}, mixinViewModuleOptions = {} }) {
    this.tableSetting = {
      ...fns,
      mixinViewModuleOptions: {
        activatedIsNeed: true, // 此页面是否在激活（进入）时，调用查询数据列表接口？
        getPublicURL: "", // 公共，API地址
        delFormat: "body", //删除接口默认body传参api风格
        deleteURL: "", // 删除接口，API地址
        renameURL: "", //重命名，API地址
        deleteIsBatch: false, // 删除接口，是否需要批量？
        deleteIsBatchKey: "id", // 删除接口，批量状态下由那个key进行标记操作？比如：pid，uid...
        body: [], //列表参数 Object
        ...mixinViewModuleOptions,
      },
    };
    this.tabClickIndex = ref(null);
    this.inputRef = ref(null);
    this.oldName = "";
    this.addOrUpdateVisible = ref(false);
    this.addOrUpdateRef = ref(null);
    this.loading = ref(false);
  }
  /**
   *
   *  激活弹窗
   * @param {*} params
   * @memberof TableUtilRef
   */
  async addOrUpdateHandle(params, options) {
    this.addOrUpdateVisible.value = true;
    await nextTick();
    this.addOrUpdateRef.value.init(params, options || {});
  }

  /**
   *
   * 删除
   * @param {*} { name }
   * @memberof TableUtilRef
   */
  deleteHandle(id) {
    this.loading.value = true;
    const {
      mixinViewModuleOptions: { getPublicURL, deleteURL, delFormat },
    } = this.tableSetting;
    request({
      url: getPublicURL + {'body' : deleteURL, 'path' : `${deleteURL}/${id}`}[delFormat],
      method: "delete",
      data: { id }
    })
      .then((res) => {
        ElMessage({
          type: "success",
          message: res.msg,
        });
        this.tableSetting.getData();
      })
      .catch(() => {
        this.loading.value = false;
      });
  }

  /**
   *
   * 单元格编辑重命名
   * @param {*} index
   * @param {*} name
   * @memberof TableUtilRef
   */
  async tabClick(index, name) {
    if (this.tabClickIndex.value !== null) return;
    this.tabClickIndex.value = index;
    this.oldName = name;
    await nextTick();
    this.inputRef.value.focus();
  }

  /**
   *
   *  inputBlur
   * @param {*} name
   * @memberof TableUtilRef
   */
  async inputBlur(name) {
    const {
      mixinViewModuleOptions: { getPublicURL, renameURL },
    } = this.tableSetting;
    if (!name) {
      ElMessage("名称不能为空", "warning");
      return;
    }

    if (!limitSpecialCharacters(name)) {
      ElMessage("字符超出长度限制", "warning");
      return;
    }

    if (this.oldName !== name) {
      await request({
        url: getPublicURL + renameURL,
        method: "post",
        data: {
          name: this.oldName,
          new_name: name,
        },
      });
    }
    this.tabClickIndex.value = null;
  }

  /**
   *
   *  enterBlur
   * @param {*} event
   * @param {*} name
   * @memberof TableUtilRef
   */
  enterBlur(event, name) {
    event.target.blur(name);
  }

  // 表头样式
  headercellStyle() {
    return {
      background: "RGB(250, 250, 250)",
    };
  }

  statusFilter = (status, statusMap = { 0: "danger", 1: "success" }) => {
    return statusMap[status];
  };

  statusFilterText = (status, statusMap = { 0: "隐藏", 1: "正常" }) => {
    return statusMap[status];
  };
}
