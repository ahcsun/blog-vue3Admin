import request from '@/plugins/axios'

export const categorySer = {
  _getData(params) { return request({ url: '/category/getData', method: 'get', params }) },
  _create(data) { return request({ url: '/category/create', method: 'post', data }) },
  _update(data) { return request({ url: '/category/update', method: 'put', data }) },
  _del(data) { return request({ url: '/category/del', method: 'delete', data }) },
}

export const articleSer = {
  _getData(params) { return request({ url: '/article/getData', method: 'get', params }) },
  _detail(params) { return request({ url: '/article/detail', method: 'get', params }) },
  _create(data) { return request({ url: '/article/create', method: 'post', data }) },
  _update(data) { return request({ url: '/article/update', method: 'put', data }) },
  _del(data) { return request({ url: '/article/del', method: 'delete', data }) },
}

export const commentSer = {
  _getData(params) { return request({ url: '/comment/getData', method: 'get', params }) },
  _detail(params) { return request({ url: '/comment/detail', method: 'get', params }) },
  _create(data) { return request({ url: '/comment/create', method: 'post', data }) },
  _update(data) { return request({ url: '/comment/update', method: 'put', data }) },
  _del(data) { return request({ url: '/comment/del', method: 'delete', data }) },
  _targetList(params) { return request({ url: '/comment/target/list', method: 'get', params }) },
}

export const albumSer = {
  _getData(params) { return request({ url: '/album/list', method: 'get', params }) },
  _detail(id) { return request({ url: `/album/${id}`, method: 'get' }) },
  _create(data) { return request({ url: '/album/create', method: 'post', data }) },
  _update(id, data) { return request({ url: `/album/${id}`, method: 'put', data }) },
  _del(data) { return request({ url: '/album/del', method: 'delete', data }) },
}

export const photoGroupSer = {
  _create(data) { return request({ url: '/photo/group/create', method: 'post', data }) },
  _update(id, data) { return request({ url: `/photo/group/${id}`, method: 'put', data }) },
  _del(id) { return request({ url: `/photo/group/${id}`, method: 'delete' }) },
}

export const photoSer = {
  _update(id, data) { return request({ url: `/photo/${id}`, method: 'put', data }) },
  _del(data) { return request({ url: '/photo/del', method: 'delete', data }) },
}

export const uploadSer = {
  _uploadImg(formData, type = 'local') {
    return request({
      url: `/upload?type=${type}`,
      method: 'post',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  _uploadBatch(formData, type = 'local') {
    return request({
      url: `/upload/batch?type=${type}`,
      method: 'post',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export const settingSer = {
  _get(group) { return request({ url: `/blog/setting/${group}`, method: 'get' }) },
  _save(group, data) { return request({ url: `/blog/setting/${group}`, method: 'put', data }) },
}

export const sysDashboardService = {
  getStats() { return request({ url: '/dashboard/stats', method: 'get' }) },
}