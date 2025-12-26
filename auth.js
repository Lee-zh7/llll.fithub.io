// 认证功能
// 定义认证模块对象，包含用户注册、登录、登出等认证相关功能
const Auth = {
    // 初始化用户系统
    // 在应用启动时调用，加载用户数据和检查自动登录状态
    init() {
        // 从本地存储加载用户数据
        this.loadUsers();
        // 检查是否有自动登录设置
        this.checkAutoLogin();
    },
    
    // 加载用户数据
    // 从localStorage加载所有注册用户，如果没有数据则创建默认用户
    loadUsers() {
        // 检查localStorage中是否存在用户数据
        if (!localStorage.getItem('users')) {
            // 初始化默认用户数据（用于演示或测试）
            const defaultUsers = [
                {
                    id: 1, // 用户ID
                    username: 'demo', // 用户名
                    email: 'demo@example.com', // 邮箱
                    password: 'demo123', // 密码（注意：实际项目应该加密）
                    createdAt: new Date().toISOString() // 创建时间
                }
            ];
            // 将默认用户数据保存到localStorage
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }
        
        // 从localStorage加载所有用户数据到内存中
        this.users = JSON.parse(localStorage.getItem('users')) || [];
    },
    
    // 检查自动登录
    // 检查用户是否设置了"记住我"选项，如果有则尝试自动登录
    checkAutoLogin() {
        // 从localStorage获取"记住我"设置
        const rememberMe = localStorage.getItem('rememberMe');
        // 如果设置了记住我
        if (rememberMe === 'true') {
            // 获取当前用户信息
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            // 如果有用户信息，输出登录成功日志
            if (currentUser) {
                console.log('自动登录成功:', currentUser.username);
            }
        }
    },
    
    // 用户注册
    // 处理新用户注册逻辑
    // 参数username: 用户名
    // 参数email: 邮箱
    // 参数password: 密码
    register(username, email, password) {
        // 验证输入：检查所有必填字段是否都有值
        if (!username || !email || !password) {
            return { success: false, message: '请填写所有必填项' };
        }
        
        // 检查用户名是否已存在：遍历用户列表查找相同用户名
        if (this.users.find(user => user.username === username)) {
            return { success: false, message: '用户名已存在' };
        }
        
        // 检查邮箱是否已存在：遍历用户列表查找相同邮箱
        if (this.users.find(user => user.email === email)) {
            return { success: false, message: '邮箱已注册' };
        }
        
        // 创建新用户对象
        const newUser = {
            id: Date.now(), // 使用时间戳作为唯一ID
            username, // 用户名
            email, // 邮箱
            password, // 密码（注意：实际项目中应该加密存储）
            createdAt: new Date().toISOString(), // 创建时间
            lastLogin: new Date().toISOString() // 最后登录时间
        };
        
        // 将新用户添加到用户列表
        this.users.push(newUser);
        // 更新localStorage中的用户数据
        localStorage.setItem('users', JSON.stringify(this.users));
        
        // 为新用户初始化健身数据存储
        this.initUserData(username);
        
        // 注册成功后自动登录
        this.login(username, password, true);
        
        // 返回成功结果
        return { success: true, message: '注册成功', user: newUser };
    },
    
    // 用户登录
    // 处理用户登录逻辑
    // 参数username: 用户名
    // 参数password: 密码
    // 参数remember: 是否记住登录状态，默认为false
    login(username, password, remember = false) {
        // 验证输入：检查用户名和密码是否提供
        if (!username || !password) {
            return { success: false, message: '请输入用户名和密码' };
        }
        
        // 查找用户：在用户列表中查找匹配的用户名
        const user = this.users.find(u => u.username === username);
        
        // 如果用户不存在，返回错误
        if (!user) {
            return { success: false, message: '用户不存在' };
        }
        
        // 验证密码：比较输入的密码和存储的密码
        if (user.password !== password) {
            return { success: false, message: '密码错误' };
        }
        
        // 更新最后登录时间
        user.lastLogin = new Date().toISOString();
        // 保存更新后的用户数据到localStorage
        localStorage.setItem('users', JSON.stringify(this.users));
        
        // 准备要存储的当前用户数据（不包含敏感信息）
        const userData = {
            id: user.id, // 用户ID
            username: user.username, // 用户名
            email: user.email, // 邮箱
            createdAt: user.createdAt // 创建时间
        };
        
        // 保存当前用户信息到localStorage（表示用户已登录）
        localStorage.setItem('currentUser', JSON.stringify(userData));
        
        // 处理"记住我"选项
        if (remember) {
            // 如果选择记住我，保存设置
            localStorage.setItem('rememberMe', 'true');
        } else {
            // 如果不记住，移除设置
            localStorage.removeItem('rememberMe');
        }
        
        // 输出登录成功日志
        console.log('登录成功:', username);
        // 返回成功结果
        return { success: true, message: '登录成功', user: userData };
    },
    
    // 用户登出
    // 处理用户登出逻辑
    logout() {
        // 从localStorage移除当前用户信息
        localStorage.removeItem('currentUser');
        // 输出登出日志
        console.log('用户已登出');
        // 返回成功结果
        return { success: true, message: '已成功登出' };
    },
    
    // 获取当前用户
    // 从localStorage获取当前登录的用户信息
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser'));
    },
    
    // 初始化用户数据
    // 为新用户创建健身相关数据的存储结构
    // 参数username: 用户名
    initUserData(username) {
        // 定义用户健身数据的默认结构
        const userData = {
            username, // 用户名
            stats: { // 统计数据
                streak: 0, // 连续训练天数
                totalWorkouts: 0, // 总训练次数
                achievements: 0, // 成就数量
                totalCalories: 0 // 总消耗卡路里
            },
            workouts: [], // 训练记录数组
            achievements: [] // 成就数组
        };
        
        // 将用户数据保存到localStorage，键名为'userData_' + username
        localStorage.setItem('userData_' + username, JSON.stringify(userData));
    },
    
    // 获取用户数据
    // 根据用户名获取用户的健身相关数据
    // 参数username: 用户名
    getUserData(username) {
        // 从localStorage获取用户数据
        const data = localStorage.getItem('userData_' + username);
        // 如果数据存在则解析为JSON对象，否则返回null
        return data ? JSON.parse(data) : null;
    },
    
    // 更新用户数据
    // 更新指定用户的健身数据
    // 参数username: 用户名
    // 参数data: 要更新的数据对象
    updateUserData(username, data) {
        // 将更新后的数据保存回localStorage
        localStorage.setItem('userData_' + username, JSON.stringify(data));
    }
};

// 全局函数（供HTML页面调用）
// 这些函数可以从HTML中的onclick等属性直接调用

// 登录用户
// HTML可直接调用的登录函数
// 参数username: 用户名
// 参数password: 密码
// 参数remember: 是否记住登录状态
function loginUser(username, password, remember = false) {
    // 调用Auth对象的login方法
    return Auth.login(username, password, remember);
}

// 注册用户
// HTML可直接调用的注册函数
// 参数username: 用户名
// 参数email: 邮箱
// 参数password: 密码
function registerUser(username, email, password) {
    // 调用Auth对象的register方法
    return Auth.register(username, email, password);
}

// 登出用户
// HTML可直接调用的登出函数
function logoutUser() {
    // 调用Auth对象的logout方法
    return Auth.logout();
}

// 页面加载时初始化
// 当DOM内容完全加载完成后，初始化认证系统
document.addEventListener('DOMContentLoaded', function() {
    // 调用Auth对象的初始化方法
    Auth.init();
});