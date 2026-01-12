/**
 * API配置文件
 * 用于切换本地开发和云端生产环境
 */

// 本地开发环境
const LOCAL_CONFIG = {
    axa: 'http://localhost:5001',
    aia: 'http://localhost:5002',
    chowtaifook: 'http://localhost:5003',
    manlife: 'http://localhost:5004'
};

// 云端生产环境（需要部署到支持Python的平台）
const CLOUD_CONFIG = {
    // 示例：部署到Render.com的API地址
    // axa: 'https://axa-pdf-server.onrender.com',
    // aia: 'https://aia-pdf-server.onrender.com',
    // chowtaifook: 'https://chowtaifook-pdf-server.onrender.com',
    // manlife: 'https://manlife-pdf-server.onrender.com'

    // 或者使用单一服务器处理所有产品
    // axa: 'https://your-api-server.com/api/axa',
    // aia: 'https://your-api-server.com/api/aia',
    // chowtaifook: 'https://your-api-server.com/api/chowtaifook',
    // manlife: 'https://your-api-server.com/api/manlife'
};

// 当前使用的配置（根据环境自动选择）
const API_CONFIG = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? LOCAL_CONFIG  // 本地开发
    : CLOUD_CONFIG; // 云端生产

// 导出配置
window.PDF_API_CONFIG = API_CONFIG;

console.log('📡 API配置已加载:', {
    环境: window.location.hostname === 'localhost' ? '本地开发' : '云端生产',
    AXA: API_CONFIG.axa,
    AIA: API_CONFIG.aia,
    周大福: API_CONFIG.chowtaifook,
    宏利: API_CONFIG.manlife
});
