// IndexedDB 持久化层
// 数据库名、版本、Store 名
const DB_NAME = 'dining_db';
const DB_VERSION = 1;
const STORE_ORDERS = 'orders';

let _db = null;

/**
 * 打开（或创建）数据库，返回 Promise<IDBDatabase>
 */
export function openDB() {
    if (_db) return Promise.resolve(_db);

    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);

        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_ORDERS)) {
                // keyPath = id，允许按 createdAt 索引
                const store = db.createObjectStore(STORE_ORDERS, { keyPath: 'id' });
                store.createIndex('createdAt', 'createdAt', { unique: false });
                store.createIndex('status', 'status', { unique: false });
            }
        };

        req.onsuccess = (e) => {
            _db = e.target.result;
            resolve(_db);
        };

        req.onerror = (e) => {
            console.error('[DB] 打开失败', e.target.error);
            reject(e.target.error);
        };
    });
}

/** 获取 objectStore 事务 */
function getStore(mode = 'readonly') {
    const tx = _db.transaction(STORE_ORDERS, mode);
    return tx.objectStore(STORE_ORDERS);
}

/**
 * 新增或更新一条订单
 */
export async function saveOrder(order) {
    await openDB();
    return new Promise((resolve, reject) => {
        const req = getStore('readwrite').put(order);
        req.onsuccess = () => resolve(order);
        req.onerror = (e) => reject(e.target.error);
    });
}

/**
 * 获取全部订单（按 createdAt 降序）
 */
export async function getAllOrders() {
    await openDB();
    return new Promise((resolve, reject) => {
        const req = getStore('readonly').getAll();
        req.onsuccess = () => {
            const sorted = (req.result || []).sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );
            resolve(sorted);
        };
        req.onerror = (e) => reject(e.target.error);
    });
}

/**
 * 按 id 获取单条订单
 */
export async function getOrder(id) {
    await openDB();
    return new Promise((resolve, reject) => {
        const req = getStore('readonly').get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = (e) => reject(e.target.error);
    });
}

/**
 * 删除一条订单
 */
export async function deleteOrder(id) {
    await openDB();
    return new Promise((resolve, reject) => {
        const req = getStore('readwrite').delete(id);
        req.onsuccess = () => resolve();
        req.onerror = (e) => reject(e.target.error);
    });
}

/**
 * 清空所有订单（慎用）
 */
export async function clearAllOrders() {
    await openDB();
    return new Promise((resolve, reject) => {
        const req = getStore('readwrite').clear();
        req.onsuccess = () => resolve();
        req.onerror = (e) => reject(e.target.error);
    });
}
