// 状态管理 - 使用localStorage持久化数据
const STORAGE_KEYS = {
    CART: 'dining_cart',
    ORDERS: 'dining_orders',
    TABLE: 'dining_table'
};

class Store {
    constructor() {
        this.listeners = new Set();
        this.cart = this.loadCart();
        this.orders = this.loadOrders();
        this.table = this.loadTable();
    }

    // 订阅状态变化
    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    notify(event) {
        this.listeners.forEach(l => l(event));
    }

    // 加载数据
    loadCart() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART)) || {};
        } catch {
            return {};
        }
    }

    loadOrders() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
        } catch {
            return [];
        }
    }

    loadTable() {
        return localStorage.getItem(STORAGE_KEYS.TABLE) || '8号桌';
    }

    // 保存数据
    saveCart() {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(this.cart));
    }

    saveOrders() {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(this.orders));
    }

    // 购物车操作
    addToCart(dish) {
        if (!this.cart[dish.id]) {
            this.cart[dish.id] = { ...dish, quantity: 0 };
        }
        this.cart[dish.id].quantity++;
        this.saveCart();
        this.notify({ type: 'cart:add', dishId: dish.id });
    }

    removeFromCart(dishId) {
        if (this.cart[dishId]) {
            this.cart[dishId].quantity--;
            if (this.cart[dishId].quantity <= 0) {
                delete this.cart[dishId];
            }
            this.saveCart();
            this.notify({ type: 'cart:remove', dishId });
        }
    }

    clearCart() {
        this.cart = {};
        this.saveCart();
        this.notify({ type: 'cart:clear' });
    }

    getCartItems() {
        return Object.values(this.cart);
    }

    getCartCount() {
        return this.getCartItems().reduce((sum, item) => sum + item.quantity, 0);
    }

    getCartTotal() {
        return this.getCartItems().reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    getDishQuantity(dishId) {
        return this.cart[dishId]?.quantity || 0;
    }

    // 订单操作
    createOrder(remark = '') {
        const items = this.getCartItems();
        if (items.length === 0) return null;

        const order = {
            id: 'ORD' + Date.now() + Math.floor(Math.random() * 100),
            table: this.table,
            items: items.map(i => ({ ...i })),
            total: this.getCartTotal(),
            remark,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.orders.unshift(order);
        this.saveOrders();
        this.clearCart();
        this.notify({ type: 'order:create', order });
        return order;
    }

    updateOrderStatus(orderId, status) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.status = status;
            order.updatedAt = new Date().toISOString();
            this.saveOrders();
            this.notify({ type: 'order:update', order });
        }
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
            total: todayOrders.length,
            pending: todayOrders.filter(o => o.status === 'pending' || o.status === 'cooking').length,
            done: todayOrders.filter(o => o.status === 'completed').length,
            revenue: todayOrders
                .filter(o => o.status !== 'pending')
                .reduce((sum, o) => sum + o.total, 0)
        };
    }
}

export const store = new Store();
