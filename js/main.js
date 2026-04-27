// 主入口文件 - 整合所有模块
import { store } from './store.js';
import { renderCategories, renderDishes, bindMenuEvents } from './menu.js';
import { renderCart, bindCartEvents } from './cart.js';
import { renderUserOrders, renderAdminOrders, bindOrdersEvents } from './orders.js';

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
        menu: 'menuView',
        orders: 'ordersView',
        admin: 'adminView'
    };
    document.getElementById(viewMap[view])?.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });

    // 控制购物车底部栏显示
    const cartBar = document.getElementById('cartBar');
    if (view === 'menu') {
        cartBar.style.display = '';
    } else {
        cartBar.style.display = 'none';
    }

    // 刷新对应视图
    if (view === 'orders') renderUserOrders();
    if (view === 'admin') renderAdminOrders();

    // 滚动到顶
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============== 初始化 ==============
function bindGlobalEvents() {
    // 视图切换
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // 弹窗关闭
    document.addEventListener('click', (e) => {
        const closeBtn = e.target.closest('[data-close]');
        if (closeBtn) {
            closeModal(closeBtn.dataset.close);
        }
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

    // 桌号从URL参数获取（支持扫码）
    const urlParams = new URLSearchParams(window.location.search);
    const tableParam = urlParams.get('table');
    if (tableParam) {
        store.table = tableParam;
        localStorage.setItem('dining_table', store.table);
    }
    document.getElementById('tableNumber').textContent = store.table;

    // ESC关闭弹窗
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            ['cart', 'dish', 'confirm'].forEach(closeModal);
        }
    });
}

// 启动
function init() {
    renderCategories();
    renderDishes();
    renderCart();
    bindMenuEvents();
    bindCartEvents(showToast, openModal, closeModal);
    bindOrdersEvents(showToast);
    bindGlobalEvents();

    // 默认菜单视图
    switchView('menu');

    console.log('🍽️ 点餐系统已启动');
}

document.addEventListener('DOMContentLoaded', init);
