const db = {}

db.set = async function (key, val) {
  localStorage.setItem(key, val)
}

db.get = async function (key, type, defaultValue = '') {
  var  storageData = localStorage.getItem(key) || defaultValue;
  switch(type) {
     case 'json' : storageData = JSON.parse(storageData); break;
     case 'boolean': storageData = storageData === 'true' ? true : storageData === 'false' ? false : defaultValue; break;
  }
  return storageData
}

export default db;