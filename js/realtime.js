// 实时通知模块 —— 基于 BroadcastChannel
// 同一浏览器内多个 Tab 之间可以即时互发消息，无需服务器
// 顾客 Tab 下单 → 商家 Tab 立即收到通知

const CHANNEL_NAME = 'dining_orders_channel';

// 消息类型常量
export const MSG = {
    ORDER_NEW:    'order:new',       // 新订单
    ORDER_UPDATE: 'order:update',    // 状态更新
    ORDER_ACK:    'order:ack',       // 商家已收到（可选）
};

let channel = null;
const listeners = new Set();

/**
 * 初始化频道（页面加载时调用一次）
 */
export function initChannel() {
    if (!('BroadcastChannel' in window)) {
        console.warn('[Realtime] 浏览器不支持 BroadcastChannel，实时推送不可用');
        return false;
    }
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (e) => {
        const { type, payload } = e.data || {};
        listeners.forEach(fn => fn(type, payload));
    };
    console.log('[Realtime] 频道已就绪:', CHANNEL_NAME);
    return true;
}

/**
 * 发布消息（顾客端下单 / 商家端改状态都会调用）
 * @param {string} type  - MSG 中定义的消息类型
 * @param {*}      payload - 订单对象或 { id, status }
 */
export function broadcast(type, payload) {
    if (!channel) return;
    channel.postMessage({ type, payload });
}

/**
 * 订阅实时消息
 * @param {(type: string, payload: any) => void} fn
 * @returns 取消订阅函数
 */
export function onMessage(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

/**
 * 关闭频道（页面卸载时调用）
 */
export function closeChannel() {
    if (channel) {
        channel.close();
        channel = null;
    }
}

// ─────────────────────────────────────────────
// 提示音（使用 Web Audio API 合成，无需外部文件）
// ─────────────────────────────────────────────
let audioCtx = null;

function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

/**
 * 播放新订单提示音（叮~咚 两声）
 */
export function playNewOrderSound() {
    try {
        const ctx = getAudioCtx();
        const notes = [783.99, 659.25]; // G5 → E5
        notes.forEach((freq, i) => {
            const osc  = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.22);

            gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.22);
            gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + i * 0.22 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.4);

            osc.start(ctx.currentTime + i * 0.22);
            osc.stop(ctx.currentTime  + i * 0.22 + 0.4);
        });
    } catch (err) {
        console.warn('[Realtime] 提示音播放失败', err);
    }
}
