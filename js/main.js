// 主入口文件 - 整合所有模块
import { store } from './store.js';
import { renderCategories, renderDishes, bindMenuEvents } from './menu.js';
import { renderCart, bindCartEvents } from './cart.js';
import { renderUserOrders, renderAdminOrders, bindOrdersEvents } from './orders.js';
import { initChannel, onMessage, playNewOrderSound, MSG } from './realtime.js';

// ============== 工具函数 ==============
function showToast(message, duration = 2000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.add('hidden');
    }, duration);
}

function openModal(name) {
    const map = { cart: 'cartModal', dish: 'dishModal', confirm: 'confirmModal' };
    const el = document.getElementById(map[name]);
    if (el) {
        el.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(name) {
    const map = { cart: 'cartModal', dish: 'dishModal', confirm: 'confirmModal' };
    const el = document.getElementById(map[name]);
    if (el) {
        el.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

// ============== 视图切换 ==============
function switchView(view) {
    ['menuView', 'ordersView', 'adminView'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    const viewMap = {
        menu:   'menuView',
        orders: 'ordersView',
        admin:  'adminView'
    };
    document.getElementById(viewMap[view])?.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });

    // 控制购物车底部栏显示
    const cartBar = document.getElementById('cartBar');
    cartBar.style.display = view === 'menu' ? '' : 'none';

    // 刷新对应视图
    if (view === 'orders') renderUserOrders();
    if (view === 'admin')  renderAdminOrders();

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============== 商家新订单提醒 ==============
/**
 * 管理端收到新订单时，弹出提醒 + 播放提示音 + 导航栏闪烁 + 横幅
 */
function notifyNewOrder(order) {
    // 提示音（需用户曾交互过页面，否则浏览器会拦截）
    playNewOrderSound();

    // Toast 提示
    showToast(`🔔 新订单！${order.table} · ¥${order.total}`, 4000);

    // 顶部横幅（管理视图内）
    const banner = document.getElementById('newOrderBanner');
    const bannerText = document.getElementById('newOrderBannerText');
    if (banner && bannerText) {
        bannerText.textContent = `🔔 新订单到达！${order.table} — ¥${order.total}`;
        banner.classList.remove('hidden');
        // 8 秒后自动收起
        clearTimeout(banner._timer);
        banner._timer = setTimeout(() => banner.classList.add('hidden'), 8000);
    }

    // 导航订单角标闪烁效果
    const adminBtn = document.querySelector('[data-view="admin"]');
    if (adminBtn) {
        adminBtn.classList.add('animate-bounce');
        setTimeout(() => adminBtn.classList.remove('animate-bounce'), 3000);
    }

    // 如果当前正在管理视图，立即刷新列表
    const adminView = document.getElementById('adminView');
    if (!adminView.classList.contains('hidden')) {
        renderAdminOrders();
    }
}

// ============== 全局事件绑定 ==============
function bindGlobalEvents() {
    // 视图切换
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // 弹窗关闭
    document.addEventListener('click', (e) => {
        const closeBtn = e.target.closest('[data-close]');
        if (closeBtn) closeModal(closeBtn.dataset.close);
    });

    // 桌号点击切换
    document.getElementById('tableNumber').addEventListener('click', () => {
        const newTable = prompt('请输入桌号：', store.table);
        if (newTable && newTable.trim()) {
            store.table = newTable.trim();
            localStorage.setItem('dining_table', store.table);
            document.getElementById('tableNumber').textContent = store.table;
            showToast('桌号已更新');
        }
    });

    // 桌号从 URL 参数获取（支持扫码）
    const urlParams = new URLSearchParams(window.location.search);
    const tableParam = urlParams.get('table');
    if (tableParam) {
        store.table = tableParam;
        localStorage.setItem('dining_table', store.table);
    }
    document.getElementById('tableNumber').textContent = store.table;

    // ESC 关闭弹窗
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') ['cart', 'dish', 'confirm'].forEach(closeModal);
    });
}

// ============== BroadcastChannel 实时监听 ==============
function bindRealtime() {
    const supported = initChannel();
    if (!supported) return;

    // 收到其他 Tab 广播的消息
    onMessage(async (type, payload) => {
        // 同步内存状态
        await store.syncFromBroadcast(type, payload);

        if (type === MSG.ORDER_NEW) {
            // 当前是商家管理 Tab → 弹出提醒
            notifyNewOrder(payload);
            updateOrderBadge();
        } else if (type === MSG.ORDER_UPDATE) {
            updateOrderBadge();
            // 若管理视图可见，刷新
            if (!document.getElementById('adminView').classList.contains('hidden')) {
                renderAdminOrders();
            }
            // 若订单视图可见，刷新
            if (!document.getElementById('ordersView').classList.contains('hidden')) {
                renderUserOrders();
            }
        }
    });
}

function updateOrderBadge() {
    const count = store.orders.filter(o => o.status !== 'completed').length;
    const badge = document.getElementById('orderBadge');
    if (count > 0) {
        badge.textContent = count;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

// ============== 启动 ==============
async function init() {
    // 先渲染菜单（不依赖订单数据）
    renderCategories();
    renderDishes();
    renderCart();
    bindMenuEvents();
    bindCartEvents(showToast, openModal, closeModal);
    bindGlobalEvents();
    bindRealtime();

    // 异步初始化 store（加载 IndexedDB 中的历史订单）
    await store.init();

    // 绑定订单事件（store ready 后）
    bindOrdersEvents(showToast);

    // 订阅本 Tab 内的状态变化
    store.subscribe((event) => {
        if (event.type?.startsWith('order:') || event.type === 'store:ready') {
            renderUserOrders();
            renderAdminOrders();
            updateOrderBadge();
        }
    });

    // 默认菜单视图
    switchView('menu');

    console.log('🍽️ 点餐系统已启动（IndexedDB + BroadcastChannel）');
}

document.addEventListener('DOMContentLoaded', init);
