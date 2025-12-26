// fitness-app.js - 健身应用核心功能
// 定义健身应用的核心功能模块，包含数据管理和业务逻辑

// 全局状态
// 定义应用状态对象，用于存储应用运行时的各种数据
let appState = {
    currentUser: null, // 当前登录用户，默认为null表示未登录
    workouts: [], // 所有训练计划数组，存储用户的所有训练记录
    exercises: [], // 所有动作数据数组，存储可用的训练动作
    currentWorkout: null // 当前正在进行的训练，默认为null表示没有正在进行的训练
};

// 初始化应用
// 应用启动时调用的主函数，负责初始化所有数据和UI
function initApp() {
    // 加载用户数据：从本地存储读取用户信息
    loadUserData();
    // 加载训练计划：从本地存储读取用户的训练记录
    loadWorkouts();
    // 加载动作数据：从本地存储或硬编码数据加载训练动作
    loadExercises();
    
    // 显示学号姓名：在页面特定位置显示学生信息
    showStudentInfo();
}

// 加载用户数据
// 从本地存储加载当前登录用户的数据
function loadUserData() {
    // 从localStorage中获取键为'fitTrackUser'的数据
    const userData = localStorage.getItem('fitTrackUser');
    // 如果存在用户数据
    if (userData) {
        // 将JSON字符串解析为JavaScript对象
        appState.currentUser = JSON.parse(userData);
        // 更新用户界面，显示用户信息
        updateUserUI();
    }
}

// 加载训练计划
// 从本地存储加载用户的训练记录
function loadWorkouts() {
    // 从localStorage中获取键为'fitTrackWorkouts'的训练数据
    const workoutsData = localStorage.getItem('fitTrackWorkouts');
    // 如果存在训练数据
    if (workoutsData) {
        // 将JSON字符串解析为JavaScript数组，并赋值给appState.workouts
        appState.workouts = JSON.parse(workoutsData);
    }
}

// 加载动作数据
// 加载所有可用的训练动作数据
function loadExercises() {
    // 这里可以加载本地JSON文件
    // 实际项目中可以从服务器API或本地JSON文件加载
    // 现在使用硬编码数据（示例中未实现具体数据）
    // 可以在这里添加示例动作数据
    // appState.exercises = [...];
}

// 更新用户界面
// 根据当前用户数据更新页面上的用户相关信息显示
function updateUserUI() {
    // 获取所有显示用户名的元素
    const usernameElements = document.querySelectorAll('#username, .user-name');
    // 获取所有显示用户等级的元素
    const userLevelElements = document.querySelectorAll('.user-level');
    
    // 如果当前用户存在（已登录）
    if (appState.currentUser) {
        // 更新所有用户名显示元素
        usernameElements.forEach(el => {
            // 设置文本内容为用户姓名，如果不存在则显示"用户"
            el.textContent = appState.currentUser.name || '用户';
        });
        
        // 更新所有用户等级显示元素
        userLevelElements.forEach(el => {
            // 设置文本内容为"Lv.等级"，如果不存在等级则显示1级
            el.textContent = `Lv.${appState.currentUser.level || 1}`;
        });
    }
}

// 保存用户数据
// 将用户数据保存到本地存储并更新应用状态
// 参数userData: 要保存的用户数据对象
function saveUserData(userData) {
    // 将用户数据转换为JSON字符串，保存到localStorage
    localStorage.setItem('fitTrackUser', JSON.stringify(userData));
    // 更新appState中的当前用户数据
    appState.currentUser = userData;
    // 更新用户界面显示
    updateUserUI();
}

// 保存训练计划
// 将新的训练计划保存到本地存储和应用状态中
// 参数workout: 要保存的训练计划对象
function saveWorkout(workout) {
    // 向workouts数组添加新的训练计划，同时添加id和创建时间
    appState.workouts.push({
        ...workout, // 展开原workout对象的所有属性
        id: Date.now(), // 使用当前时间戳作为唯一ID
        createdAt: new Date().toISOString() // 添加ISO格式的创建时间
    });
    
    // 将更新后的训练计划数组保存到localStorage
    localStorage.setItem('fitTrackWorkouts', JSON.stringify(appState.workouts));
}

// 获取训练历史
// 获取按时间倒序排列的训练记录（最新的在前面）
function getWorkoutHistory() {
    // 对训练记录进行排序：按创建时间从新到旧排序
    return appState.workouts.sort((a, b) => 
        // 比较两个日期的毫秒数，b-a得到降序排列
        new Date(b.createdAt) - new Date(a.createdAt)
    );
}

// 计算连续训练天数
// 计算用户连续进行训练的天数
function calculateStreak() {
    // 如果没有训练记录或训练记录为空，返回0
    if (!appState.workouts || appState.workouts.length === 0) return 0;
    
    // 获取所有训练日期并转换为可读字符串格式
    const dates = appState.workouts
        // 将ISO时间转换为日期字符串（如"Mon Dec 18 2023"）
        .map(w => new Date(w.createdAt).toDateString())
        // 按日期从新到旧排序
        .sort((a, b) => new Date(b) - new Date(a));
    
    let streak = 0; // 连续天数计数器
    const today = new Date().toDateString(); // 获取今天的日期字符串
    let currentDate = today; // 当前检查的日期，初始为今天
    
    // 检查今天是否有训练
    if (dates.includes(today)) {
        streak++; // 如果有，连续天数加1
        dates.splice(dates.indexOf(today), 1); // 从数组中移除今天的记录
    }
    
    // 检查连续训练天数
    let datePointer = new Date(); // 创建日期指针，从今天开始
    // 无限循环，直到找到不连续的训练日
    while (true) {
        // 将日期指针向前移动一天（昨天）
        datePointer.setDate(datePointer.getDate() - 1);
        // 获取昨天的日期字符串
        const yesterday = datePointer.toDateString();
        
        // 如果昨天有训练记录
        if (dates.includes(yesterday)) {
            streak++; // 连续天数加1
            dates.splice(dates.indexOf(yesterday), 1); // 从数组中移除
        } else {
            // 如果昨天没有训练，跳出循环
            break;
        }
    }
    
    // 返回计算出的连续训练天数
    return streak;
}

// 获取总训练次数
// 返回用户的总训练次数
function getTotalWorkouts() {
    // 直接返回训练记录数组的长度
    return appState.workouts.length;
}

// 获取今日训练
// 查找并返回今天进行的训练记录
function getTodayWorkout() {
    // 获取今天的日期字符串
    const today = new Date().toDateString();
    // 在训练记录中查找今天的训练
    return appState.workouts.find(workout => 
        // 将训练记录的创建时间转换为日期字符串并与今天比较
        new Date(workout.createdAt).toDateString() === today
    );
}

// 显示学号姓名
// 在页面上显示学生的学号和姓名信息
function showStudentInfo() {
    // 获取所有显示学生信息的元素
    const studentInfoElements = document.querySelectorAll('.student-info');
    // 为每个元素设置HTML内容
    studentInfoElements.forEach(el => {
        el.innerHTML = '学号: 25216950138 | 姓名: 李志浩';
    });
}

// 导出常用函数（用于Node.js环境）
// 如果当前环境支持CommonJS模块系统（如Node.js）
if (typeof module !== 'undefined' && module.exports) {
    // 将函数导出为模块
    module.exports = {
        initApp, // 初始化应用
        saveUserData, // 保存用户数据
        saveWorkout, // 保存训练计划
        getWorkoutHistory, // 获取训练历史
        calculateStreak, // 计算连续训练天数
        getTotalWorkouts // 获取总训练次数
    };
}

// 页面加载完成后初始化
// 当DOM内容完全加载完成后，初始化应用
document.addEventListener('DOMContentLoaded', function() {
    // 调用initApp函数启动应用
    initApp();
});