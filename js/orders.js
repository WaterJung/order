// 订单管理模块
import { store } from './store.js';
import { statusConfig } from './data.js';

let adminFilter = 'all';

// 格式化时间
function formatTime(iso) {
    const d = new Date(iso);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60) return '刚刚';
    if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
    if (d.toDateString() === now.toDateString()) {
        return `今天 ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    }
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

// 客户端订单渲染
export function renderUserOrders() {
    const container = document.getElementById('ordersList');
    const orders = store.orders;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state bg-white rounded-2xl">
                <i class="fa-solid fa-receipt"></i>
                <p>还没有订单</p>
                <p class="text-sm mt-1">快去点餐吧</p>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => orderCardHTML(order, false)).join('');
}

// 管理端订单渲染
export function renderAdminOrders() {
    const container = document.getElementById('adminOrdersList');
    const orders = store.getOrders(adminFilter);

    renderAdminStats();

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state bg-white rounded-2xl">
                <i class="fa-solid fa-inbox"></i>
                <p>暂无${adminFilter === 'all' ? '' : statusConfig[adminFilter]?.label || ''}订单</p>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => orderCardHTML(order, true)).join('');
}

function renderAdminStats() {
    const stats = store.getTodayStats();
    document.getElementById('statTotal').textContent = stats.total;
    document.getElementById('statPending').textContent = stats.pending;
    document.getElementById('statDone').textContent = stats.done;
    document.getElementById('statRevenue').textContent = stats.revenue;
}

function orderCardHTML(order, isAdmin) {
    const status = statusConfig[order.status];
    const nextActions = getNextActions(order.status);

    return `
        <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div class="p-4 border-b border-gray-100">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center gap-2">
                        <i class="fa-solid fa-location-dot text-primary"></i>
                        <span class="font-bold text-dark">${order.table}</span>
                        <span class="status-badge ${status.class}">
                            <i class="fa-solid ${status.icon}"></i>
                            ${status.label}
                        </span>
                    </div>
                    <span class="text-xs text-gray-400">${formatTime(order.createdAt)}</span>
                </div>
                <div class="text-xs text-gray-400 font-mono">订单号: ${order.id}</div>
            </div>

            <div class="p-4 space-y-2">
                ${order.items.map(item => `
                    <div class="flex items-center gap-2 text-sm">
                        <img src="${item.image}" alt="${item.name}" class="w-10 h-10 rounded-lg object-cover"
                            onerror="this.src='https://dummyimage.com/100x100/f1f5f9/94a3b8.png&text=${encodeURIComponent(item.name)}'">
                        <span class="flex-1 text-dark">${item.name}</span>
                        <span class="text-gray-400">× ${item.quantity}</span>
                        <span class="w-16 text-right text-dark font-medium">¥${item.price * item.quantity}</span>
                    </div>
                `).join('')}
                ${order.remark ? `
                    <div class="mt-2 p-2 bg-yellow-50 rounded-lg text-xs text-yellow-700">
                        <i class="fa-solid fa-pen"></i> 备注：${order.remark}
                    </div>
                ` : ''}
            </div>

            <div class="px-4 pb-4 flex items-center justify-between">
                <div>
                    <span class="text-xs text-gray-500">共${order.items.reduce((s, i) => s + i.quantity, 0)}份</span>
                    <span class="text-lg font-bold text-primary ml-2">¥${order.total}</span>
                </div>
                ${isAdmin && nextActions.length > 0 ? `
                    <div class="flex gap-2">
                        ${nextActions.map(a => `
                            <button class="px-3 py-1.5 ${a.class} rounded-lg text-xs font-medium transition"
                                data-order-action data-id="${order.id}" data-status="${a.status}">
                                <i class="fa-solid ${a.icon}"></i> ${a.label}
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function getNextActions(currentStatus) {
    const actions = {
        pending: [
            { status: 'cooking', label: '接单制作', icon: 'fa-fire-burner', class: 'bg-orange-500 text-white hover:bg-orange-600' }
        ],
        cooking: [
            { status: 'served', label: '已上菜', icon: 'fa-bell-concierge', class: 'bg-blue-500 text-white hover:bg-blue-600' }
        ],
        served: [
            { status: 'completed', label: '完成订单', icon: 'fa-check', class: 'bg-green-500 text-white hover:bg-green-600' }
        ],
        completed: []
    };
    return actions[currentStatus] || [];
}

export function bindOrdersEvents(showToast) {
    // 管理端订单操作（async：需等待 IndexedDB 写入完成）
    document.getElementById('adminOrdersList').addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-order-action]');
        if (!btn) return;
        const { id, status } = btn.dataset;
        await store.updateOrderStatus(id, status);
        showToast(`订单状态已更新为：${statusConfig[status].label}`);
    });

    // 过滤按钮
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            adminFilter = btn.dataset.filter;
            renderAdminOrders();
        });
    });

    // 更新订单徽章
    const updateBadge = () => {
        const count = store.orders.filter(o => o.status !== 'completed').length;
        const badge = document.getElementById('orderBadge');
        if (count > 0) {
            badge.textContent = count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    };
    updateBadge();

    // 订阅订单变化
    store.subscribe((event) => {
        if (event.type?.startsWith('order:')) {
            renderUserOrders();
            renderAdminOrders();
            updateBadge();
        }
    });
}
