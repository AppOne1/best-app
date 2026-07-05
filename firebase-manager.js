/* ═══════════════════════════════════════════
   firebase-manager.js
   جایگزین کامل db.js — ذخیره‌سازی ابری
   ═══════════════════════════════════════════ */

var firebaseConfig = {
  apiKey: "AIzaSyAq9Rbdzmp8dAbd0EbpSAPdqb9NRja9D2E",
  authDomain: "best-app-8c1fb.firebaseapp.com",
  projectId: "best-app-8c1fb",
  storageBucket: "best-app-8c1fb.firebasestorage.app",
  messagingSenderId: "6797124951716",
  appId: "1:697124951716:web:0ade1fb8edb6a8ae3e3831"
};

firebase.initializeApp(firebaseConfig);
var _fs = firebase.firestore();

var DB = {
  async init() { return true; },

  async getAll(storeName) {
    try {
      var snap = await _fs.collection(storeName).get();
      var items = [];
      snap.forEach(function(doc) { items.push(doc.data()); });
      return items;
    } catch (e) { console.error('getAll:', e); return []; }
  },

  async get(storeName, id) {
    try {
      var d = await _fs.collection(storeName).doc(String(id)).get();
      return d.exists ? d.data() : null;
    } catch (e) { console.error('get:', e); return null; }
  },

  async put(storeName, data) {
    try {
      await _fs.collection(storeName).doc(String(data.id)).set(data);
    } catch (e) { console.error('put:', e); throw e; }
  },

  async del(storeName, id) {
    try {
      await _fs.collection(storeName).doc(String(id)).delete();
    } catch (e) { console.error('del:', e); throw e; }
  },

  async clear(storeName) {
    try {
      var snap = await _fs.collection(storeName).get();
      var batch = _fs.batch();
      snap.forEach(function(doc) { batch.delete(doc.ref); });
      await batch.commit();
    } catch (e) { console.error('clear:', e); throw e; }
  },

  async seed() {
    var cats = await this.getAll('categories');
    if (!cats.length) {
      var dc = [
        { id: 'cat-1', name: 'ابزارها', icon: '🔧' },
        { id: 'cat-2', name: 'امنیت', icon: '🛡' },
        { id: 'cat-3', name: 'رسانه', icon: '🎬' },
        { id: 'cat-4', name: 'بهره‌وری', icon: '📊' }
      ];
      for (var i = 0; i < dc.length; i++) await this.put('categories', dc[i]);
    }
    if (!(await this.get('settings', 'admin_pass'))) {
      var d = {
        admin_pass: 'admin123',
        site_name: 'Best App',
        site_desc: 'فروشگاه تخصصی نرم‌افزار',
        card_number: '6037-XXXX-XXXX-XXXX',
        card_name: 'نام صاحب حساب',
        phone: '09155304248',
        email: 'alavinia.sh@gmail.com',
        support: '@BestApp_Support',
        market_text: ''
      };
      for (var k in d) {
        if (d.hasOwnProperty(k))
          await this.put('settings', { id: k, key: k, value: d[k] });
      }
    }
  },

  async setting(k) {
    var s = await this.get('settings', k);
    return s ? s.value : null;
  },

  async setSetting(k, v) {
    return this.put('settings', { id: k, key: k, value: v });
  }
};