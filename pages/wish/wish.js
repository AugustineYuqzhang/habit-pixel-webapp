// pages/wish/wish.js
const app = getApp();
const { generateId } = require('../../utils/util');

Page({
  data: {
    wishes: [],
    newWishName: '',
    newWishDescription: '',
    selectedWish: null,
    showAttackModal: false,
  },

  onLoad() {
    this.loadWishes();
  },

  onShow() {
    this.loadWishes();
  },

  loadWishes() {
    this.setData({
      wishes: app.globalData.wishes,
    });
  },

  // 输入愿望名称
  onWishNameInput(e) {
    this.setData({
      newWishName: e.detail.value,
    });
  },

  // 输入愿望描述
  onWishDescriptionInput(e) {
    this.setData({
      newWishDescription: e.detail.value,
    });
  },

  // 添加新愿望
  addWish() {
    const name = this.data.newWishName.trim();
    const description = this.data.newWishDescription.trim();
    
    if (!name) {
      wx.showToast({
        title: '请输入愿望名称',
        icon: 'none',
      });
      return;
    }

    const newWish = {
      id: generateId(),
      name,
      description: description || '我想要实现这个愿望！',
      hp: 100, // 初始HP
      maxHp: 100,
      reward: 100, // 完成后奖励的金币
      completed: false,
      createdAt: new Date().toISOString(),
      difficulty: 'medium', // easy, medium, hard
      category: 'personal', // personal, work, health, etc.
      attacks: [], // 攻击记录
    };

    app.addWish(newWish);
    
    this.setData({
      newWishName: '',
      newWishDescription: '',
    });
    
    wx.showToast({
      title: '愿望添加成功！去打败它吧！',
      icon: 'success',
    });
    
    this.loadWishes();
  },

  // 选择愿望进行攻击
  selectWish(e) {
    const wishId = e.currentTarget.dataset.id;
    const wish = this.data.wishes.find(w => w.id === wishId);
    
    if (wish && !wish.completed) {
      this.setData({
        selectedWish: wish,
        showAttackModal: true,
      });
    }
  },

  // 攻击愿望
  attackWish() {
    const wish = this.data.selectedWish;
    if (!wish) return;

    // 计算伤害（基础伤害 + 装备加成）
    const baseDamage = 10;
    const equipmentBonus = app.globalData.equipment.reduce((sum, eq) => sum + (eq.attack || 0), 0);
    const totalDamage = baseDamage + equipmentBonus;

    const result = app.attackWish(wish.id, totalDamage);
    
    if (result.success) {
      // 记录攻击
      wish.attacks.push({
        damage: totalDamage,
        time: new Date().toISOString(),
        remainingHp: wish.hp,
      });

      if (result.completed) {
        wx.showToast({
          title: `愿望达成！获得${wish.reward}金币！`,
          icon: 'success',
          duration: 2000,
        });
      } else {
        wx.showToast({
          title: `攻击成功！造成${totalDamage}点伤害`,
          icon: 'success',
        });
      }
      
      this.setData({
        showAttackModal: false,
        selectedWish: null,
      });
      
      this.loadWishes();
    }
  },

  // 删除愿望
  deleteWish(e) {
    const wishId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个愿望吗？',
      success: (res) => {
        if (res.confirm) {
          const index = app.globalData.wishes.findIndex(w => w.id === wishId);
          if (index !== -1) {
            app.globalData.wishes.splice(index, 1);
            wx.setStorageSync('wishes', app.globalData.wishes);
            wx.showToast({
              title: '删除成功',
              icon: 'success',
            });
            this.loadWishes();
          }
        }
      },
    });
  },

  // 获取攻击力
  getAttackPower() {
    const baseDamage = 10;
    const equipmentBonus = app.globalData.equipment.reduce((sum, eq) => sum + (eq.attack || 0), 0);
    return baseDamage + equipmentBonus;
  },

  // 关闭攻击模态框
  closeAttackModal() {
    this.setData({
      showAttackModal: false,
      selectedWish: null,
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '我正在挑战这些愿望怪兽，快来帮我一起打败它们！',
      path: '/pages/wish/wish',
    };
  },
});