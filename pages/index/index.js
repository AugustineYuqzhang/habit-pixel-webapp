// pages/index/index.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    coins: 0,
    level: 1,
    experience: 0,
    todayHabits: [],
    completedToday: 0,
    wishes: [],
  },

  onLoad() {
    this.loadUserData();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadUserData();
  },

  loadUserData() {
    const globalData = app.globalData;
    const today = new Date().toDateString();
    
    // 计算今日完成的习惯
    const todayHabits = globalData.habits.filter(habit => {
      return habit.lastCompleted && new Date(habit.lastCompleted).toDateString() === today;
    });

    this.setData({
      userInfo: globalData.userInfo,
      coins: globalData.coins,
      level: globalData.level,
      experience: globalData.experience,
      todayHabits: todayHabits,
      completedToday: todayHabits.length,
      wishes: globalData.wishes.slice(0, 3), // 显示前3个愿望
    });
  },

  // 导航到习惯页面
  goToHabits() {
    wx.switchTab({
      url: '/pages/habit/habit',
    });
  },

  // 导航到愿望页面
  goToWishes() {
    wx.switchTab({
      url: '/pages/wish/wish',
    });
  },

  // 快速打卡
  quickCheckIn(e) {
    const habitId = e.currentTarget.dataset.id;
    const result = app.completeHabit(habitId);
    
    if (result.success) {
      wx.showToast({
        title: `打卡成功！获得${result.reward}金币`,
        icon: 'success',
      });
      this.loadUserData();
    } else {
      wx.showToast({
        title: '打卡失败',
        icon: 'error',
      });
    }
  },

  // 快速攻击愿望怪兽
  quickAttack(e) {
    const wishId = e.currentTarget.dataset.id;
    const damage = 10; // 基础伤害
    const result = app.attackWish(wishId, damage);
    
    if (result.success) {
      if (result.completed) {
        wx.showToast({
          title: '愿望达成！获得奖励！',
          icon: 'success',
        });
      } else {
        wx.showToast({
          title: '攻击成功！',
          icon: 'none',
        });
      }
      this.loadUserData();
    }
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '快来和我一起养成好习惯，打败愿望怪兽吧！',
      path: '/pages/index/index',
      imageUrl: '/images/share.png',
    };
  },
});