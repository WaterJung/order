// 状态管理
// - 购物车：localStorage（轻量，无需跨设备）
// - 订单：IndexedDB（持久化、容量大、结构化）
// - 实时推送：BroadcastChannel（同浏览器多 Tab 即时同步）

import { saveOrder, getAllOrders, openDB } from './db.js';
import { broadcast, MSG } from './realtime.js';

const STORAGE_KEYS = {
    CART:  'dining_cart',
    TABLE: 'dining_table'
};

class Store {
    constructor() {
        this.listeners = new Set();
        this.cart   = this._loadCart();
        this.orders = [];          // 异步从 IndexedDB 加载
        this.table  = this._loadTable();
        this._ready = false;
        this._readyCallbacks = [];
    }

    // ── 初始化（异步，加载 IndexedDB 订单） ─────────────────────────
    async init() {
        await openDB();
        this.orders = await getAllOrders();
        this._ready = true;
        this._readyCallbacks.forEach(fn => fn());
        this._readyCallbacks = [];
        this.notify({ type: 'store:ready' });
    }

    /** 等待 init() 完成后执行 */
    onReady(fn) {
        if (this._ready) fn();
        else this._readyCallbacks.push(fn);
    }

    // ── 发布/订阅 ────────────────────────────────────────────────────
    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    notify(event) {
        this.listeners.forEach(l => l(event));
    }

    // ── 购物车（localStorage） ───────────────────────────────────────
    _loadCart() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART)) || {}; }
        catch { return {}; }
    }

    _loadTable() {
        return localStorage.getItem(STORAGE_KEYS.TABLE) || '8号桌';
    }

    _saveCart() {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(this.cart));
    }

    addToCart(dish) {
        if (!this.cart[dish.id]) this.cart[dish.id] = { ...dish, quantity: 0 };
        this.cart[dish.id].quantity++;
        this._saveCart();
        this.notify({ type: 'cart:add', dishId: dish.id });
    }

    removeFromCart(dishId) {
        if (this.cart[dishId]) {
            this.cart[dishId].quantity--;
            if (this.cart[dishId].quantity <= 0) delete this.cart[dishId];
            this._saveCart();
            this.notify({ type: 'cart:remove', dishId });
        }
    }

    clearCart() {
        this.cart = {};
        this._saveCart();
        this.notify({ type: 'cart:clear' });
    }

    getCartItems()         { return Object.values(this.cart); }
    getCartCount()         { return this.getCartItems().reduce((s, i) => s + i.quantity, 0); }
    getCartTotal()         { return this.getCartItems().reduce((s, i) => s + i.price * i.quantity, 0); }
    getDishQuantity(dishId){ return this.cart[dishId]?.quantity || 0; }

    // ── 订单（IndexedDB + BroadcastChannel） ────────────────────────

    /**
     * 创建新订单并持久化
     * @param {string} remark
     * @returns {Promise<object|null>}
     */
    async createOrder(remark = '') {
        const items = this.getCartItems();
        if (items.length === 0) return null;

        const order = {
            id:        'ORD' + Date.now() + Math.floor(Math.random() * 100),
            table:     this.table,
            items:     items.map(i => ({ ...i })),
            total:     this.getCartTotal(),
            remark,
            status:    'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // 1. 写入 IndexedDB
        await saveOrder(order);

        // 2. 更新内存列表
        this.orders.unshift(order);

        // 3. 清空购物车
        this.clearCart();

        // 4. 通知本 Tab
        this.notify({ type: 'order:create', order });

        // 5. 广播给商家 Tab（BroadcastChannel）
        broadcast(MSG.ORDER_NEW, order);

        return order;
    }

    /**
     * 更新订单状态
     * @param {string} orderId
     * @param {string} status
     */
    async updateOrderStatus(orderId, status) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        order.status    = status;
        order.updatedAt = new Date().toISOString();

        // 1. 持久化
        await saveOrder(order);

        // 2. 通知本 Tab
        this.notify({ type: 'order:update', order });

        // 3. 广播给其他 Tab
        broadcast(MSG.ORDER_UPDATE, { id: orderId, status, updatedAt: order.updatedAt });
    }

    getOrders(filter = 'all') {
        if (filter === 'all') return this.orders;
        return this.orders.filter(o => o.status === filter);
    }

    getTodayStats() {
        const today = new Date().toDateString();
        const todayOrders = this.orders.filter(o =>
            new Date(o.createdAt).toDateString() === today
        );
        return {
            total:   todayOrders.length,
            pending: todayOrders.filter(o => o.status === 'pending' || o.status === 'cooking').length,
            done:    todayOrders.filter(o => o.status === 'completed').length,
            revenue: todayOrders
                .filter(o => o.status !== 'pending')
                .reduce((sum, o) => sum + o.total, 0)
        };
    }

    /**
     * 当收到其他 Tab 的广播时，同步内存并触发 UI 刷新
     * （由 main.js 中的 onMessage 回调调用）
     */
    async syncFromBroadcast(type, payload) {
        if (type === MSG.ORDER_NEW) {
            // 避免重复插入（自己发出的广播也会被自己收到）
            if (!this.orders.find(o => o.id === payload.id)) {
                this.orders.unshift(payload);
                this.notify({ type: 'order:create', order: payload });
            }
        } else if (type === MSG.ORDER_UPDATE) {
            const order = this.orders.find(o => o.id === payload.id);
            if (order) {
                order.status    = payload.status;
                order.updatedAt = payload.updatedAt;
                this.notify({ type: 'order:update', order });
            } else {
                // 本 Tab 没有该订单（如商家先开管理页），从 DB 重载
                this.orders = await getAllOrders();
                this.notify({ type: 'order:update', order: payload });
            }
        }
    }
}

export const store = new Store();
