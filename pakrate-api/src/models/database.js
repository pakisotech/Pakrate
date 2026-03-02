const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.join(__dirname, '../../data');
const DB_FILE = path.join(DB_PATH, 'database.json');

// Ensure data directory exists
if (!fs.existsSync(DB_PATH)) {
  fs.mkdirSync(DB_PATH, { recursive: true });
}

// Initialize database with default structure
function initDatabase() {
  const defaultData = {
    users: [],
    apps: [],
    subscriptions: [],
    generations: [],
    createdAt: new Date().toISOString()
  };
  
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
  }
  
  return defaultData;
}

// Read database
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return initDatabase();
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return initDatabase();
  }
}

// Write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing database:', error);
    return false;
  }
}

// Generate unique ID
function generateId() {
  return crypto.randomUUID();
}

// Hash password using crypto
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

// Verify password
function verifyPassword(password, hashedPassword) {
  const [salt, hash] = hashedPassword.split(':');
  const verifyHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
}

// User operations
const User = {
  create(userData) {
    const db = readDB();
    const id = generateId();
    const newUser = {
      id,
      ...userData,
      plan: 'starter',
      aiMessagesUsed: 0,
      aiMessagesLimit: 100,
      appsCreated: 0,
      appsLimit: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.users.push(newUser);
    writeDB(db);
    
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  findByEmail(email) {
    const db = readDB();
    return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  findById(id) {
    const db = readDB();
    const user = db.users.find(u => u.id === id);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  },

  update(id, updates) {
    const db = readDB();
    const index = db.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    db.users[index] = {
      ...db.users[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    writeDB(db);
    const { password, ...userWithoutPassword } = db.users[index];
    return userWithoutPassword;
  },

  incrementAiUsage(id) {
    const db = readDB();
    const index = db.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    db.users[index].aiMessagesUsed += 1;
    db.users[index].updatedAt = new Date().toISOString();
    writeDB(db);
    
    return db.users[index].aiMessagesUsed;
  },

  canUseAi(id) {
    const db = readDB();
    const user = db.users.find(u => u.id === id);
    if (!user) return false;
    
    return user.aiMessagesUsed < user.aiMessagesLimit;
  }
};

// App operations
const App = {
  create(appData) {
    const db = readDB();
    const id = generateId();
    const newApp = {
      id,
      ...appData,
      status: 'building',
      deployedUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.apps.push(newApp);
    writeDB(db);
    return newApp;
  },

  findByUserId(userId) {
    const db = readDB();
    return db.apps.filter(a => a.userId === userId);
  },

  findById(id) {
    const db = readDB();
    return db.apps.find(a => a.id === id);
  },

  update(id, updates) {
    const db = readDB();
    const index = db.apps.findIndex(a => a.id === id);
    if (index === -1) return null;
    
    db.apps[index] = {
      ...db.apps[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    writeDB(db);
    return db.apps[index];
  },

  delete(id) {
    const db = readDB();
    const index = db.apps.findIndex(a => a.id === id);
    if (index === -1) return false;
    
    db.apps.splice(index, 1);
    writeDB(db);
    return true;
  }
};

// Subscription operations
const Subscription = {
  create(subData) {
    const db = readDB();
    const id = generateId();
    const newSub = {
      id,
      ...subData,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.subscriptions.push(newSub);
    writeDB(db);
    return newSub;
  },

  findByUserId(userId) {
    const db = readDB();
    return db.subscriptions.find(s => s.userId === userId && s.status === 'active');
  },

  update(id, updates) {
    const db = readDB();
    const index = db.subscriptions.findIndex(s => s.id === id);
    if (index === -1) return null;
    
    db.subscriptions[index] = {
      ...db.subscriptions[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    writeDB(db);
    return db.subscriptions[index];
  }
};

// Generation log operations
const Generation = {
  create(genData) {
    const db = readDB();
    const id = generateId();
    const newGen = {
      id,
      ...genData,
      createdAt: new Date().toISOString()
    };
    
    db.generations.push(newGen);
    writeDB(db);
    return newGen;
  },

  findByUserId(userId) {
    const db = readDB();
    return db.generations.filter(g => g.userId === userId).sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  }
};

module.exports = {
  initDatabase,
  readDB,
  writeDB,
  generateId,
  hashPassword,
  verifyPassword,
  User,
  App,
  Subscription,
  Generation
};
