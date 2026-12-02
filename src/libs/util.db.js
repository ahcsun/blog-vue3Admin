/**
 * db.js —— localStorage 异步封装（健壮版）
 * 保留 async 签名，便于将来替换为 IndexedDB / 远程存储时调用方无需改动
 */

const PREFIX = '' // 需要命名空间时设置，例如 'app:'

export const StorageType = Object.freeze({
  STRING: 'string',
  JSON: 'json',
  BOOLEAN: 'boolean',
  NUMBER: 'number'
})

/* ---------------- 存储后端：localStorage 不可用时降级为内存 ---------------- */

function createMemoryStorage() {
  const map = new Map()
  return {
    get length() { return map.size },
    key(i) { return [...map.keys()][i] ?? null },
    getItem(k) { return map.has(k) ? map.get(k) : null },
    setItem(k, v) { map.set(k, String(v)) },
    removeItem(k) { map.delete(k) },
    clear() { map.clear() }
  }
}

let _storage = null

function getStorage() {
  if (_storage) return _storage

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const s = window.localStorage
      const probe = '__db_probe__'
      s.setItem(probe, '1') // 隐私模式 / 禁用 Cookie 时会抛异常
      s.removeItem(probe)
      _storage = s
      return _storage
    }
  } catch (e) {
    console.warn('[db] localStorage 不可用，已降级为内存存储：', e)
  }

  _storage = createMemoryStorage()
  return _storage
}

/* ---------------- 内部工具 ---------------- */

const fullKey = (key) => (PREFIX ? PREFIX + key : String(key))

function serialize(val) {
  if (typeof val === 'string') return val
  if (val === undefined) return ''
  const json = JSON.stringify(val) // 对象 / 数组 / boolean / number / null
  return json === undefined ? String(val) : json // 函数、Symbol 等
}

function deserialize(raw, type, defaultValue) {
  switch (type) {
    case StorageType.JSON: {
      if (raw === '') return defaultValue
      try {
        return JSON.parse(raw)
      } catch (e) {
        console.warn('[db] JSON 解析失败，返回默认值：', raw)
        return defaultValue
      }
    }
    case StorageType.BOOLEAN: {
      if (raw === 'true' || raw === '1') return true
      if (raw === 'false' || raw === '0') return false
      return defaultValue
    }
    case StorageType.NUMBER: {
      const n = Number(raw)
      return raw !== '' && Number.isFinite(n) ? n : defaultValue
    }
    case StorageType.STRING:
    default:
      return raw
  }
}

/* ---------------- 对外 API ---------------- */

const db = {
  /** 写入；返回是否成功（空间不足等异常不会向上抛） */
  set(key, val) {
    const storage = getStorage()
    try {
      storage.setItem(fullKey(key), serialize(val))
      return true
    } catch (e) {
      console.error('[db] set 失败（可能是空间已满）：', key, e)
      return false
    }
  },

  /** 读取；key 不存在时返回 defaultValue */
  get(key, type = StorageType.STRING, defaultValue = '') {
    const storage = getStorage()
    const raw = storage.getItem(fullKey(key))
    if (raw === null) return defaultValue // 关键：不能用 `||`，否则存空字符串会被误判
    return deserialize(raw, type, defaultValue)
  },

  /** 读取，不存在则用 factory 生成并写入 */
  async getOrSet(key, factory, type = StorageType.STRING, defaultValue = '') {
    const existed = await db.has(key)
    if (!existed) {
      const value = typeof factory === 'function' ? await factory() : factory
      await db.set(key, value)
      return value
    }
    return db.get(key, type, defaultValue)
  },

  /** 删除单个 key */
  remove(key) {
    getStorage().removeItem(fullKey(key))
    return true
  },

  /** 是否存在（注意：值为 '' 也算存在） */
  has(key) {
    return getStorage().getItem(fullKey(key)) !== null
  },

  /** 列出当前命名空间下的所有 key */
  keys() {
    const storage = getStorage()
    const result = []
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i)
      if (k == null) continue
      if (!PREFIX) {
        result.push(k)
      } else if (k.startsWith(PREFIX)) {
        result.push(k.slice(PREFIX.length))
      }
    }
    return result
  },

  /** 清空；设置了 PREFIX 时只清自己的命名空间 */
  clear() {
    const storage = getStorage()
    if (!PREFIX) {
      storage.clear()
      return true
    }
    const all = db.keys()
    all.forEach((k) => storage.removeItem(fullKey(k)))
    return true
  }
}

export default db