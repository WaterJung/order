// 菜品展示模块
import { categories, dishes, tagConfig } from './data.js';
import { store } from './store.js';

let currentCategory = 'hot';
let searchKeyword = '';

// 渲染分类列表
export function renderCategories() {
    const container = document.getElementById('categoryList');
    container.innerHTML = categories.map(cat => `
        <button class="category-btn ${cat.id === currentCategory ? 'active' : ''}" data-category="${cat.id}">
            <i class="fa-solid ${cat.icon}"></i>
            <span>${cat.name}</span>
        </button>
    `).join('');

    container.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-category]');
        if (btn) {
            currentCategory = btn.dataset.category;
            renderCategories();
            scrollToCategory(currentCategory);
        }
    });
}

function scrollToCategory(catId) {
    const el = document.getElementById('cat-' + catId);
    if (el) {
        const offset = el.getBoundingClientRect().top + window.pageYOffset - 100;
        window.scrollTo({ top: offset, behavior: 'smooth' });
    }
}

// 渲染菜品网格
export function renderDishes() {
    const container = document.getElementById('dishContainer');
    const filtered = searchKeyword
        ? dishes.filter(d => d.name.includes(searchKeyword) || d.desc.includes(searchKeyword))
        : dishes;

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-bowl-food"></i>
                <p>暂无匹配的菜品</p>
            </div>
        `;
        return;
    }

    container.innerHTML = categories.map(cat => {
        const catDishes = filtered.filter(d => d.categoryId === cat.id);
        if (catDishes.length === 0) return '';
        return `
            <div id="cat-${cat.id}" class="scroll-mt-24">
                <div class="category-title">
                    <span class="category-title-bar"></span>
                    <h3 class="text-lg font-bold text-dark">
                        <i class="fa-solid ${cat.icon} text-primary mr-1"></i>
                        ${cat.name}
                    </h3>
                    <span class="text-sm text-gray-400">${catDishes.length}款</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    ${catDishes.map(dishCardHTML).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function dishCardHTML(dish) {
    const qty = store.getDishQuantity(dish.id);
    const tagsHTML = (dish.tags || []).map(t => {
        const cfg = tagConfig[t];
        if (!cfg) return '';
        return `<span class="badge ${cfg.class}"><i class="fa-solid ${cfg.icon} text-[10px]"></i> ${cfg.label}</span>`;
    }).join('');

    return `
        <div class="dish-card" data-dish-id="${dish.id}">
            <img class="dish-image" src="${dish.image}" alt="${dish.name}" 
                onerror="this.src='https://dummyimage.com/200x200/f1f5f9/94a3b8.png&text=${encodeURIComponent(dish.name)}'" loading="lazy">
            <div class="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                    <div class="flex items-start justify-between gap-2">
                        <h4 class="font-bold text-dark truncate">${dish.name}</h4>
                    </div>
                    <div class="flex flex-wrap gap-1 mt-1">${tagsHTML}</div>
                    <p class="text-xs text-gray-500 mt-1 line-clamp-2">${dish.desc}</p>
                    <div class="flex items-center gap-2 mt-1 text-xs text-gray-400">
                        <span><i class="fa-solid fa-star text-accent"></i> ${dish.rating}</span>
                        <span><i class="fa-solid fa-fire text-primary"></i> 销量${dish.sales}</span>
                    </div>
                </div>
                <div class="flex items-center justify-between mt-2">
                    <span class="text-primary font-bold text-lg">¥<span class="text-xl">${dish.price}</span></span>
                    <div class="flex items-center gap-2" data-qty-area>
                        ${qty > 0 ? `
                            <button class="qty-btn qty-minus" data-action="minus" data-id="${dish.id}">
                                <i class="fa-solid fa-minus"></i>
                            </button>
                            <span class="font-bold text-sm w-6 text-center">${qty}</span>
                        ` : ''}
                        <button class="qty-btn qty-plus" data-action="plus" data-id="${dish.id}">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// 事件绑定
export function bindMenuEvents() {
    const container = document.getElementById('dishContainer');
    container.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-action]');
        if (actionBtn) {
            e.stopPropagation();
            const id = actionBtn.dataset.id;
            const action = actionBtn.dataset.action;
            const dish = dishes.find(d => d.id === id);
            if (!dish) return;

            if (action === 'plus') {
                store.addToCart(dish);
                actionBtn.classList.add('pulse-scale');
                setTimeout(() => actionBtn.classList.remove('pulse-scale'), 300);
            } else if (action === 'minus') {
                store.removeFromCart(id);
            }
            return;
        }

        const card = e.target.closest('[data-dish-id]');
        if (card) {
            const dish = dishes.find(d => d.id === card.dataset.dishId);
            if (dish) showDishModal(dish);
        }
    });

    // 搜索
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        searchKeyword = e.target.value.trim();
        renderDishes();
    });
    document.getElementById('clearSearch').addEventListener('click', () => {
        searchInput.value = '';
        searchKeyword = '';
        renderDishes();
    });

    // 订阅购物车变化更新UI
    store.subscribe((event) => {
        if (event.type?.startsWith('cart:')) {
            updateDishQuantityUI(event.dishId);
        }
    });
}

function updateDishQuantityUI(dishId) {
    // 更新所有菜品卡片上的数量显示
    const cards = document.querySelectorAll(`[data-dish-id]`);
    cards.forEach(card => {
        const dish = dishes.find(d => d.id === card.dataset.dishId);
        if (!dish) return;
        const qty = store.getDishQuantity(dish.id);
        const qtyArea = card.querySelector('[data-qty-area]');
        if (qtyArea) {
            qtyArea.innerHTML = `
                ${qty > 0 ? `
                    <button class="qty-btn qty-minus" data-action="minus" data-id="${dish.id}">
                        <i class="fa-solid fa-minus"></i>
                    </button>
                    <span class="font-bold text-sm w-6 text-center">${qty}</span>
                ` : ''}
                <button class="qty-btn qty-plus" data-action="plus" data-id="${dish.id}">
                    <i class="fa-solid fa-plus"></i>
                </button>
            `;
        }
    });
}

// 菜品详情弹窗
function showDishModal(dish) {
    const modal = document.getElementById('dishModal');
    const content = document.getElementById('dishModalContent');
    const tagsHTML = (dish.tags || []).map(t => {
        const cfg = tagConfig[t];
        if (!cfg) return '';
        return `<span class="badge ${cfg.class}"><i class="fa-solid ${cfg.icon} text-[10px]"></i> ${cfg.label}</span>`;
    }).join('');
    const qty = store.getDishQuantity(dish.id);

    content.innerHTML = `
        <div class="relative h-64">
            <img src="${dish.image}" alt="${dish.name}" class="w-full h-full object-cover"
                onerror="this.src='https://dummyimage.com/400x400/f1f5f9/94a3b8.png&text=${encodeURIComponent(dish.name)}'">
            <button class="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow-lg" data-close="dish">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        <div class="p-5">
            <h3 class="text-xl font-bold text-dark mb-2">${dish.name}</h3>
            <div class="flex flex-wrap gap-1 mb-2">${tagsHTML}</div>
            <p class="text-gray-600 text-sm mb-4">${dish.desc}</p>
            <div class="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <span><i class="fa-solid fa-star text-accent"></i> ${dish.rating}分</span>
                <span><i class="fa-solid fa-fire text-primary"></i> 销量${dish.sales}</span>
            </div>
            <div class="flex items-center justify-between pt-4 border-t">
                <span class="text-2xl font-bold text-primary">¥${dish.price}</span>
                <div class="flex items-center gap-3" id="modalQtyArea">
                    ${qty > 0 ? `
                        <button class="qty-btn qty-minus" data-modal-action="minus">
                            <i class="fa-solid fa-minus"></i>
                        </button>
                        <span class="font-bold text-lg w-8 text-center">${qty}</span>
                    ` : ''}
                    <button class="qty-btn qty-plus" data-modal-action="plus">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');

    // 弹窗内的加减按钮
    content.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-modal-action]');
        if (!btn) return;
        const action = btn.dataset.modalAction;
        if (action === 'plus') store.addToCart(dish);
        else store.removeFromCart(dish.id);
        showDishModal(dish); // 刷新弹窗
    }, { once: true });
}
