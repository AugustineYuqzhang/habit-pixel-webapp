// app.js
App({
  onLaunch() {
    // 初始化云开发（如果需要）
    wx.cloud.init({
      env: 'your-cloud-env-id', // 替换为你的云环境ID
      traceUser: true,
    });

    // 检查本地存储的用户数据
    const userInfo = wx.getStorageSync('userInfo');
    const coins = wx.getStorageSync('coins') || 0;
    const habits = wx.getStorageSync('habits') || [];
    const wishes = wx.getStorageSync('wishes') || [];
    const equipment = wx.getStorageSync('equipment') || [];

    // 设置全局数据
    this.globalData = {
      userInfo,
      coins,
      habits,
      wishes,
      equipment,
      level: 1,
      experience: 0,
    };
  },

  globalData: {
    userInfo: null,
    coins: 0,
    habits: [],
    wishes: [],
    equipment: [],
    level: 1,
    experience: 0,
  },

  // 更新金币
  updateCoins(amount) {
    this.globalData.coins += amount;
    if (this.globalData.coins < 0) this.globalData.coins = 0;
    wx.setStorageSync('coins', this.globalData.coins);
    return this.globalData.coins;
  },

  // 添加习惯
  addHabit(habit) {
    this.globalData.habits.push(habit);
    wx.setStorageSync('habits', this.globalData.habits);
  },

  // 完成习惯打卡
  completeHabit(habitId) {
    const habit = this.globalData.habits.find(h => h.id === habitId);
    if (habit) {
      habit.completed = true;
      habit.lastCompleted = new Date().toISOString();
      habit.streak++;
      
      // 奖励金币和经验
      const reward = 10; // 基础金币
      this.updateCoins(reward);
      this.gainExperience(5);
      
      wx.setStorageSync('habits', this.globalData.habits);
      return { success: true, reward };
    }
    return { success: false };
  },

  // 获得经验
  gainExperience(exp) {
    this.globalData.experience += exp;
    // 升级逻辑
    const expNeeded = this.globalData.level * 100;
    if (this.globalData.experience >= expNeeded) {
      this.globalData.level++;
      this.globalData.experience -= expNeeded;
      // 升级奖励
      this.updateCoins(50);
    }
    wx.setStorageSync('level', this.globalData.level);
    wx.setStorageSync('experience', this.globalData.experience);
  },

  // 添加愿望
  addWish(wish) {
    this.globalData.wishes.push(wish);
    wx.setStorageSync('wishes', this.globalData.wishes);
  },

  // 攻击愿望怪兽
  attackWish(wishId, damage) {
    const wish = this.globalData.wishes.find(w => w.id === wishId);
    if (wish) {
      wish.hp -= damage;
      if (wish.hp <= 0) {
        wish.hp = 0;
        wish.completed = true;
        // 完成愿望奖励
        this.updateCoins(wish.reward);
        this.gainExperience(20);
      }
      wx.setStorageSync('wishes', this.globalData.wishes);
      return { success: true, completed: wish.completed };
    }
    return { success: false };
  },
});