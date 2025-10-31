const users = new Map();

class UserStore {
  async findOne(filter) {
    if (filter.email) {
      return users.get(filter.email) || null;
    }
    return null;
  }

  async findById(id) {
    for (const user of users.values()) {
      if (user._id === id) {
        return user;
      }
    }
    return null;
  }

  async create(userData) {
    const id = `user_${Date.now()}`;
    const user = {
      _id: id,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
      toSafeJSON: function() {
        return {
          id: this._id,
          name: this.name,
          email: this.email,
        };
      },
    };
    users.set(userData.email, user);
    return user;
  }
}

module.exports = new UserStore();
