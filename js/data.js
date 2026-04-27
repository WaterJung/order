// 菜品数据模块
export const categories = [
    { id: 'hot', name: '招牌热菜', icon: 'fa-fire' },
    { id: 'cold', name: '精致凉菜', icon: 'fa-snowflake' },
    { id: 'soup', name: '滋补靓汤', icon: 'fa-bowl-food' },
    { id: 'seafood', name: '海鲜河鲜', icon: 'fa-fish' },
    { id: 'staple', name: '米饭面食', icon: 'fa-wheat-awn' },
    { id: 'drink', name: '饮品甜点', icon: 'fa-mug-hot' }
];

// 使用UI Avatars和占位图服务生成菜品图片
const img = (name, color) => `https://dummyimage.com/400x400/${color}/ffffff.png&text=${encodeURIComponent(name)}`;

export const dishes = [
    // 招牌热菜
    {
        id: 'h001', categoryId: 'hot', name: '宫保鸡丁', price: 38,
        desc: '经典川菜，鸡丁外嫩内滑，花生香脆，甜辣适中',
        image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=400&fit=crop',
        tags: ['hot', 'spicy'], sales: 1258, rating: 4.9
    },
    {
        id: 'h002', categoryId: 'hot', name: '麻婆豆腐', price: 28,
        desc: '麻辣鲜香，豆腐嫩滑，下饭神器',
        image: 'https://images.unsplash.com/photo-1582452734423-5c8e6df88bff?w=400&h=400&fit=crop',
        tags: ['spicy'], sales: 985, rating: 4.8
    },
    {
        id: 'h003', categoryId: 'hot', name: '红烧肉', price: 58,
        desc: '肥而不腻，入口即化，色泽红亮',
        image: 'https://images.unsplash.com/photo-1625938144755-652e08e359b7?w=400&h=400&fit=crop',
        tags: ['hot'], sales: 1560, rating: 4.9
    },
    {
        id: 'h004', categoryId: 'hot', name: '鱼香肉丝', price: 36,
        desc: '咸甜酸辣兼备，葱姜蒜味突出',
        image: 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=400&h=400&fit=crop',
        tags: ['new'], sales: 756, rating: 4.7
    },
    {
        id: 'h005', categoryId: 'hot', name: '糖醋里脊', price: 42,
        desc: '外酥里嫩，酸甜可口，老少皆宜',
        image: 'https://images.unsplash.com/photo-1625398407796-82650a8c9dd1?w=400&h=400&fit=crop',
        tags: ['hot'], sales: 892, rating: 4.8
    },
    {
        id: 'h006', categoryId: 'hot', name: '辣子鸡', price: 48,
        desc: '干辣椒满载，鸡肉香脆，越嚼越香',
        image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&h=400&fit=crop',
        tags: ['spicy'], sales: 1102, rating: 4.9
    },

    // 精致凉菜
    {
        id: 'c001', categoryId: 'cold', name: '口水鸡', price: 32,
        desc: '皮脆肉嫩，麻辣鲜香，让人垂涎欲滴',
        image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=400&h=400&fit=crop',
        tags: ['spicy'], sales: 678, rating: 4.8
    },
    {
        id: 'c002', categoryId: 'cold', name: '拍黄瓜', price: 12,
        desc: '清爽开胃，蒜香浓郁',
        image: 'https://images.unsplash.com/photo-1619894991209-9f9694be648a?w=400&h=400&fit=crop',
        tags: ['veg'], sales: 1324, rating: 4.6
    },
    {
        id: 'c003', categoryId: 'cold', name: '凉拌木耳', price: 18,
        desc: '爽脆可口，养生佳品',
        image: 'https://images.unsplash.com/photo-1604908554165-3e595da75b85?w=400&h=400&fit=crop',
        tags: ['veg'], sales: 556, rating: 4.5
    },
    {
        id: 'c004', categoryId: 'cold', name: '皮蛋豆腐', price: 16,
        desc: '清凉滑嫩，开胃小菜',
        image: 'https://images.unsplash.com/photo-1625944525533-473d7a6c4c90?w=400&h=400&fit=crop',
        tags: ['veg'], sales: 412, rating: 4.4
    },
    {
        id: 'c005', categoryId: 'cold', name: '夫妻肺片', price: 38,
        desc: '麻辣鲜香，色泽诱人',
        image: 'https://images.unsplash.com/photo-1541533848490-bc8115cd6522?w=400&h=400&fit=crop',
        tags: ['spicy', 'hot'], sales: 823, rating: 4.9
    },
    {
        id: 'c006', categoryId: 'cold', name: '凉拌海蜇', price: 28,
        desc: '爽口弹牙，营养丰富',
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=400&fit=crop',
        tags: ['new'], sales: 234, rating: 4.5
    },

    // 滋补靓汤
    {
        id: 's001', categoryId: 'soup', name: '老火例汤', price: 22,
        desc: '慢火熬制，滋补养生',
        image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=400&fit=crop',
        tags: ['hot'], sales: 456, rating: 4.7
    },
    {
        id: 's002', categoryId: 'soup', name: '酸辣汤', price: 18,
        desc: '酸辣开胃，料足味浓',
        image: 'https://images.unsplash.com/photo-1547424450-eaa1f1dcc22e?w=400&h=400&fit=crop',
        tags: ['spicy'], sales: 678, rating: 4.6
    },
    {
        id: 's003', categoryId: 'soup', name: '玉米排骨汤', price: 32,
        desc: '清甜鲜美，营养丰富',
        image: 'https://images.unsplash.com/photo-1604152135912-04a022e23696?w=400&h=400&fit=crop',
        tags: [], sales: 389, rating: 4.8
    },
    {
        id: 's004', categoryId: 'soup', name: '番茄蛋花汤', price: 16,
        desc: '家常美味，酸甜开胃',
        image: 'https://images.unsplash.com/photo-1547308283-b941e6ecd55c?w=400&h=400&fit=crop',
        tags: ['veg'], sales: 1023, rating: 4.5
    },

    // 海鲜河鲜
    {
        id: 'f001', categoryId: 'seafood', name: '清蒸鲈鱼', price: 88,
        desc: '肉质鲜嫩，原汁原味',
        image: 'https://images.unsplash.com/photo-1535473895227-bdecb20fb157?w=400&h=400&fit=crop',
        tags: ['hot'], sales: 623, rating: 4.9
    },
    {
        id: 'f002', categoryId: 'seafood', name: '蒜蓉粉丝虾', price: 68,
        desc: '蒜香浓郁，虾肉Q弹',
        image: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=400&h=400&fit=crop',
        tags: ['new', 'hot'], sales: 789, rating: 4.8
    },
    {
        id: 'f003', categoryId: 'seafood', name: '香辣蟹', price: 128,
        desc: '肉质肥美，麻辣过瘾',
        image: 'https://images.unsplash.com/photo-1625944010726-4b3fa2b30d49?w=400&h=400&fit=crop',
        tags: ['spicy', 'hot'], sales: 456, rating: 4.9
    },
    {
        id: 'f004', categoryId: 'seafood', name: '水煮鱼', price: 78,
        desc: '麻辣鲜香，鱼肉滑嫩',
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&h=400&fit=crop',
        tags: ['spicy'], sales: 1134, rating: 4.8
    },

    // 米饭面食
    {
        id: 'r001', categoryId: 'staple', name: '扬州炒饭', price: 22,
        desc: '粒粒分明，配料丰富',
        image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=400&fit=crop',
        tags: ['hot'], sales: 1823, rating: 4.7
    },
    {
        id: 'r002', categoryId: 'staple', name: '米饭', price: 3,
        desc: '东北大米，颗粒饱满',
        image: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=400&h=400&fit=crop',
        tags: [], sales: 5623, rating: 4.5
    },
    {
        id: 'r003', categoryId: 'staple', name: '牛肉面', price: 28,
        desc: '汤浓面Q，牛肉软烂',
        image: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=400&h=400&fit=crop',
        tags: ['hot'], sales: 892, rating: 4.8
    },
    {
        id: 'r004', categoryId: 'staple', name: '葱油拌面', price: 18,
        desc: '葱香浓郁，简单美味',
        image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&h=400&fit=crop',
        tags: ['new'], sales: 534, rating: 4.6
    },
    {
        id: 'r005', categoryId: 'staple', name: '小笼包', price: 25,
        desc: '皮薄馅多，汤汁鲜美',
        image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&h=400&fit=crop',
        tags: ['hot'], sales: 1245, rating: 4.9
    },

    // 饮品甜点
    {
        id: 'd001', categoryId: 'drink', name: '鲜榨橙汁', price: 15,
        desc: '100%鲜榨，维C满满',
        image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=400&fit=crop',
        tags: ['veg'], sales: 1023, rating: 4.6
    },
    {
        id: 'd002', categoryId: 'drink', name: '可乐', price: 8,
        desc: '冰镇可口可乐',
        image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&h=400&fit=crop',
        tags: [], sales: 2134, rating: 4.5
    },
    {
        id: 'd003', categoryId: 'drink', name: '茉莉花茶', price: 12,
        desc: '清香怡人，解腻消食',
        image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=400&h=400&fit=crop',
        tags: ['veg'], sales: 678, rating: 4.7
    },
    {
        id: 'd004', categoryId: 'drink', name: '红豆双皮奶', price: 18,
        desc: '奶香浓郁，甜而不腻',
        image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop',
        tags: ['new'], sales: 456, rating: 4.8
    },
    {
        id: 'd005', categoryId: 'drink', name: '杨枝甘露', price: 22,
        desc: '芒果香浓，西米Q弹',
        image: 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=400&h=400&fit=crop',
        tags: ['hot', 'new'], sales: 823, rating: 4.9
    },
    {
        id: 'd006', categoryId: 'drink', name: '芒果布丁', price: 16,
        desc: '入口即化，芒果香浓',
        image: 'https://images.unsplash.com/photo-1488900128323-21503983a07e?w=400&h=400&fit=crop',
        tags: ['new'], sales: 345, rating: 4.7
    }
];

export const tagConfig = {
    hot: { label: '热销', class: 'badge-hot', icon: 'fa-fire' },
    new: { label: '新品', class: 'badge-new', icon: 'fa-star' },
    spicy: { label: '辣', class: 'badge-spicy', icon: 'fa-pepper-hot' },
    veg: { label: '素', class: 'badge-veg', icon: 'fa-leaf' }
};

export const statusConfig = {
    pending: { label: '待处理', class: 'status-pending', icon: 'fa-clock' },
    cooking: { label: '制作中', class: 'status-cooking', icon: 'fa-fire-burner' },
    served: { label: '已上菜', class: 'status-served', icon: 'fa-bell-concierge' },
    completed: { label: '已完成', class: 'status-completed', icon: 'fa-check-circle' }
};
