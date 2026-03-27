// pages/habit/habit.js
const app = getApp();
const { generateId, formatTime } = require('../../utils/util');

Page({
  data: {
    habits: [],
    newHabitName: '',
    editingHabit: null,
    filter: 'all', // all, active, completed
  },

  onLoad() {
    this.loadHabits();
  },

  onShow() {
    this.loadHabits();
  },

  loadHabits() {
    this.setData({
      habits: app.globalData.habits,
    });
  },

  // 输入习惯名称
  onHabitNameInput(e) {
    this.setData({
      newHabitName: e.detail.value,
    });
  },

  // 添加新习惯
  addHabit() {
    const name = this.data.newHabitName.trim();
    if (!name) {
      wx.showToast({
        title: '请输入习惯名称',
        icon: 'none',
      });
      return;
    }

    const newHabit = {
      id: generateId(),
      name,
      description: '',
      completed: false,
      streak: 0,
      lastCompleted: null,
      createdAt: new Date().toISOString(),
      difficulty: 'medium', // easy, medium, hard
      category: 'health', // health, study, work, life
      reminder: false,
      reminderTime: '09:00',
    };

    app.addHabit(newHabit);
    
    this.setData({
      newHabitName: '',
    });
    
    wx.showToast({
      title: '习惯添加成功',
      icon: 'success',
    });
    
    this.loadHabits();
  },

  // 切换习惯完成状态
  toggleHabit(e) {
    const habitId = e.currentTarget.dataset.id;
    const habit = this.data.habits.find(h => h.id === habitId);
    
    if (habit && !habit.completed) {
      const result = app.completeHabit(habitId);
      if (result.success) {
        wx.showToast({
          title: `打卡成功！获得${result.reward}金币`,
          icon: 'success',
        });
        this.loadHabits();
      }
    }
  },

  // 编辑习惯
  editHabit(e) {
    const habitId = e.currentTarget.dataset.id;
    const habit = this.data.habits.find(h => h.id === habitId);
    
    if (habit) {
      this.setData({
        editingHabit: { ...habit },
        showEditModal: true,
      });
    }
  },

  // 删除习惯
  deleteHabit(e) {
    const habitId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个习惯吗？',
      success: (res) => {
        if (res.confirm) {
          const index = app.globalData.habits.findIndex(h => h.id === habitId);
          if (index !== -1) {
            app.globalData.habits.splice(index, 1);
            wx.setStorageSync('habits', app.globalData.habits);
            wx.showToast({
              title: '删除成功',
              icon: 'success',
            });
            this.loadHabits();
          }
        }
      },
    });
  },

  // 设置过滤器
  setFilter(e) {
    const filter = e.currentTarget.dataset.filter;
    this.setData({ filter });
  },

  // 获取过滤后的习惯列表
  filteredHabits() {
    const { habits, filter } = this.data;
    
    switch (filter) {
      case 'active':
        return habits.filter(h => !h.completed);
      case 'completed':
        return habits.filter(h => h.completed);
      default:
        return habits;
    }
  },

  // 重置所有习惯
  resetAllHabits() {
    wx.showModal({
      title: '确认重置',
      content: '这将重置所有习惯的完成状态，确定要继续吗？',
      success: (res) => {
        if (res.confirm) {
          app.globalData.habits.forEach(habit => {
            habit.completed = false;
          });
          wx.setStorageSync('habits', app.globalData.habits);
          wx.showToast({
            title: '已重置所有习惯',
            icon: 'success',
          });
          this.loadHabits();
        }
      },
    });
  },

  // 分享习惯
  onShareAppMessage() {
    return {
      title: '我正在养成这些好习惯，一起来挑战吧！',
      path: '/pages/habit/habit',
    };
  },
});