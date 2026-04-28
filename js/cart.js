// 购物车模块
import { store } from './store.js';

export function renderCart() {
    const items = store.getCartItems();
    const count = store.getCartCount();
    const total = store.getCartTotal();

    // 底部栏更新
    document.getElementById('cartCount').textContent = count;
    document.getElementById('cartTotal').textContent = total;
    const submitBtn = document.getElementById('submitOrderBtn');
    submitBtn.disabled = count === 0;

    // 弹窗内列表
    const listEl = document.getElementById('cartItemsList');
    const modalTotal = document.getElementById('cartModalTotal');
    modalTotal.textContent = total;

    if (items.length === 0) {
        listEl.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-cart-shopping"></i>
                <p>购物车是空的</p>
                <p class="text-sm mt-1">快去选择您喜欢的菜品吧</p>
            </div>
        `;
        return;
    }

    listEl.innerHTML = items.map(item => `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                onerror="this.src='https://dummyimage.com/100x100/f1f5f9/94a3b8.png&text=${encodeURIComponent(item.name)}'">
            <div class="flex-1 min-w-0">
                <div class="font-semibold text-dark truncate">${item.name}</div>
                <div class="text-primary font-bold">¥${item.price}</div>
            </div>
            <div class="flex items-center gap-2">
                <button class="qty-btn qty-minus" data-cart-action="minus" data-id="${item.id}">
                    <i class="fa-solid fa-minus"></i>
                </button>
                <span class="font-bold w-6 text-center">${item.quantity}</span>
                <button class="qty-btn qty-plus" data-cart-action="plus" data-id="${item.id}">
                    <i class="fa-solid fa-plus"></i>
                </button>
            </div>
        </div>
    `).join('');
}

export function bindCartEvents(showToast, openModal, closeModal) {
    // 底部栏点击打开购物车
    document.getElementById('cartToggle').addEventListener('click', () => {
        if (store.getCartCount() === 0) {
            showToast('购物车是空的，快去挑选美食吧');
            return;
        }
        openModal('cart');
    });

    // 购物车商品增减
    document.getElementById('cartItemsList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cart-action]');
        if (!btn) return;
        const id = btn.dataset.id;
        const action = btn.dataset.cartAction;
        const item = store.cart[id];
        if (!item) return;

        if (action === 'plus') {
            store.addToCart(item);
        } else {
            store.removeFromCart(id);
        }
    });

    // 清空购物车
    document.getElementById('clearCartBtn').addEventListener('click', () => {
        if (store.getCartCount() === 0) return;
        if (confirm('确认清空购物车？')) {
            store.clearCart();
            showToast('购物车已清空');
            closeModal('cart');
        }
    });

    // 提交订单
    document.getElementById('submitOrderBtn').addEventListener('click', () => {
        if (store.getCartCount() === 0) {
            showToast('请先选择菜品');
            return;
        }
        showConfirmModal();
        openModal('confirm');
    });

    // 确认下单（async：等待 IndexedDB 写入完成）
    document.getElementById('confirmOrderBtn').addEventListener('click', async () => {
        const btn = document.getElementById('confirmOrderBtn');
        btn.disabled = true;
        btn.textContent = '提交中…';
        try {
            const remark = document.getElementById('orderRemark').value.trim();
            const order = await store.createOrder(remark);
            if (order) {
                showToast('🎉 下单成功！请耐心等待');
                closeModal('confirm');
                closeModal('cart');
                document.getElementById('orderRemark').value = '';
            }
        } finally {
            btn.disabled = false;
            btn.textContent = '确认下单';
        }
    });

    // 订阅更新
    store.subscribe((event) => {
        if (event.type?.startsWith('cart:') || event.type === 'order:create') {
            renderCart();
        }
    });
}

function showConfirmModal() {
    const items = store.getCartItems();
    const total = store.getCartTotal();
    const infoEl = document.getElementById('confirmOrderInfo');
    infoEl.innerHTML = `
        <div class="flex justify-between mb-2">
            <span class="text-gray-500">桌号</span>
            <span class="font-medium">${store.table}</span>
        </div>
        <div class="flex justify-between mb-2">
            <span class="text-gray-500">菜品数量</span>
            <span class="font-medium">${store.getCartCount()}份</span>
        </div>
        <div class="border-t pt-2 mt-2 max-h-32 overflow-y-auto space-y-1">
            ${items.map(i => `
                <div class="flex justify-between text-xs">
                    <span class="text-gray-600">${i.name} × ${i.quantity}</span>
                    <span>¥${i.price * i.quantity}</span>
                </div>
            `).join('')}
        </div>
        <div class="flex justify-between mt-3 pt-2 border-t font-bold">
            <span>合计</span>
            <span class="text-primary">¥${total}</span>
        </div>
    `;
}
