// 应用核心功能
// 定义主应用对象，包含应用的核心功能方法
const App = {
    // 初始化应用
    // 应用启动时调用的方法，用于设置初始状态和绑定事件
    init() {
        // 检查用户登录状态，确定是否已登录
        this.checkLoginStatus();
        // 绑定全局事件，如模态框关闭等
        this.bindGlobalEvents();
    },
    
    // 检查登录状态
    // 验证用户是否已登录，返回用户信息或null
    checkLoginStatus() {
        // 从认证模块获取当前登录的用户信息
        const user = Auth.getCurrentUser();
        // 返回用户信息（如果未登录则返回null）
        return user;
    },
    
    // 绑定全局事件
    // 绑定页面级别的通用事件监听器
    bindGlobalEvents() {
        // 为整个文档添加点击事件监听器，处理模态框关闭
        document.addEventListener('click', function(e) {
            // 检查点击的元素是否是模态框关闭按钮或模态框遮罩层
            if (e.target.classList.contains('close-modal') || 
                e.target.classList.contains('modal-overlay')) {
                // 查找最近的模态框遮罩层元素
                const modal = e.target.closest('.modal-overlay');
                // 如果找到模态框元素
                if (modal) {
                    // 隐藏模态框（设置display为none）
                    modal.style.display = 'none';
                }
            }
        });
    },
    
    // 显示消息
    // 在页面上显示临时消息通知，支持不同类型的消息
    // 参数message: 要显示的消息文本
    // 参数type: 消息类型，默认为'info'，可以是'success', 'error', 'warning'等
    showMessage(message, type = 'info') {
        // 移除页面上可能已存在的消息元素
        const existing = document.querySelector('.app-message');
        // 如果存在旧消息，从DOM中移除
        if (existing) existing.remove();
        
        // 创建新的消息元素
        const messageEl = document.createElement('div');
        // 设置消息元素的CSS类名，包括消息类型
        messageEl.className = `app-message message-${type}`;
        // 设置消息元素的HTML内容，包括消息文本和关闭按钮
        messageEl.innerHTML = `
            <div class="message-content">
                <span>${message}</span>
                <button class="message-close">×</button>
            </div>
        `;
        
        // 将消息元素添加到页面body的末尾
        document.body.appendChild(messageEl);
        
        // 使用setTimeout实现显示动画效果
        // 等待10毫秒后添加show类，触发CSS过渡动画
        setTimeout(() => messageEl.classList.add('show'), 10);
        
        // 绑定关闭按钮的点击事件
        messageEl.querySelector('.message-close').addEventListener('click', function() {
            // 移除show类触发隐藏动画
            messageEl.classList.remove('show');
            // 等待动画结束后从DOM中移除元素
            setTimeout(() => messageEl.remove(), 300);
        });
        
        // 设置消息自动隐藏定时器
        // 3秒后自动隐藏消息
        setTimeout(() => {
            // 检查消息元素是否仍在DOM中（可能已被手动关闭）
            if (messageEl.parentNode) {
                // 触发隐藏动画
                messageEl.classList.remove('show');
                // 等待动画结束后移除元素
                setTimeout(() => messageEl.remove(), 300);
            }
        }, 3000);
    },
    
    // 加载用户健身数据
    // 根据用户名加载用户的健身相关数据
    // 参数username: 要加载数据的用户名
    loadUserFitnessData(username) {
        // 从认证模块获取指定用户的完整数据
        const userData = Auth.getUserData(username);
        
        // 如果用户数据不存在（可能是新用户）
        if (!userData) {
            // 初始化用户数据，创建默认的数据结构
            Auth.initUserData(username);
            // 重新获取初始化后的用户数据
            return Auth.getUserData(username);
        }
        
        // 返回找到的用户数据
        return userData;
    },
    
    // 更新用户统计数据
    // 更新指定用户的健身统计数据
    // 参数username: 要更新数据的用户名
    // 参数updates: 包含要更新的统计字段和值的对象
    updateUserStats(username, updates) {
        // 获取用户当前的数据
        const userData = Auth.getUserData(username);
        
        // 如果用户数据不存在，记录错误并返回
        if (!userData) {
            console.error('用户数据不存在:', username);
            return;
        }
        
        // 更新统计数据
        // 使用扩展运算符合并原有统计数据和新的更新数据
        userData.stats = { ...userData.stats, ...updates };
        
        // 保存更新后的数据到存储
        Auth.updateUserData(username, userData);
        
        // 返回更新后的统计数据
        return userData.stats;
    }
};

// 工具函数
// 格式化日期显示
// 将日期字符串转换为相对时间或格式化日期
// 参数dateString: 要格式化的日期字符串
function formatDate(dateString) {
    // 将字符串转换为Date对象
    const date = new Date(dateString);
    // 获取当前时间
    const now = new Date();
    // 计算时间差（毫秒）
    const diffMs = now - date;
    // 将毫秒差转换为天数差
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    // 根据天数差返回不同的格式化结果
    if (diffDays === 0) {
        // 今天
        return '今天';
    } else if (diffDays === 1) {
        // 昨天
        return '昨天';
    } else if (diffDays < 7) {
        // 一周内显示X天前
        return `${diffDays}天前`;
    } else {
        // 超过一周显示完整日期
        return date.toLocaleDateString('zh-CN');
    }
}

// 验证邮箱格式
// 检查输入的邮箱地址是否符合基本格式要求
// 参数email: 要验证的邮箱字符串
function validateEmail(email) {
    // 定义邮箱验证的正则表达式
    // 格式：非空字符@非空字符.非空字符
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // 使用正则表达式测试邮箱字符串
    return re.test(email);
}

// 防抖函数
// 创建一个防抖函数，防止短时间内多次触发同一函数
// 参数func: 要防抖的目标函数
// 参数wait: 等待时间（毫秒），在此期间内再次调用会重置计时器
function debounce(func, wait) {
    // 存储定时器ID的变量
    let timeout;
    // 返回一个新的函数，这个函数具有防抖功能
    return function executedFunction(...args) {
        // 定义延迟执行的函数
        const later = () => {
            // 清除定时器
            clearTimeout(timeout);
            // 执行目标函数并传入参数
            func(...args);
        };
        // 清除之前的定时器（如果存在）
        clearTimeout(timeout);
        // 设置新的定时器，在wait毫秒后执行later函数
        timeout = setTimeout(later, wait);
    };
}

// 页面加载时初始化
// 当DOM内容完全加载完成后执行初始化代码
document.addEventListener('DOMContentLoaded', function() {
    // 调用App对象的初始化方法
    App.init();
});