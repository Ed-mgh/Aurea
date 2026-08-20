
const AureaApp = (() => {
  const KEYS = {
    products: "aurea_products_v1",
    users: "aurea_users_v1",
    orders: "aurea_orders_v1",
    session: "aurea_session_v1",
    adminSetup: "aurea_admin_setup_v1"
  };

  const DEFAULT_PRODUCTS = [
    {
      id: "soap_single",
      name: "Áurea — Jabón de jengibre y miel",
      presentation: "Barra individual de 100 g",
      price: 45,
      launch_price: 40,
      stock: 40,
      active: true
    },
    {
      id: "soap_double",
      name: "Áurea — Paquete doble",
      presentation: "2 barras de 100 g en bolsita de tela",
      price: 80,
      launch_price: 80,
      stock: 20,
      active: true
    }
  ];

  function getJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function setJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function init() {
    if (!localStorage.getItem(KEYS.products)) setJSON(KEYS.products, DEFAULT_PRODUCTS);
    if (!localStorage.getItem(KEYS.users)) setJSON(KEYS.users, []);
    if (!localStorage.getItem(KEYS.orders)) setJSON(KEYS.orders, []);
  }

  async function sha256(text) {
    const data = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
  }

  function uuid(prefix = "") {
    if (crypto.randomUUID) return prefix + crypto.randomUUID();
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function products() { return getJSON(KEYS.products, DEFAULT_PRODUCTS); }
  function saveProducts(value) { setJSON(KEYS.products, value); }
  function users() { return getJSON(KEYS.users, []); }
  function saveUsers(value) { setJSON(KEYS.users, value); }
  function orders() { return getJSON(KEYS.orders, []); }
  function saveOrders(value) { setJSON(KEYS.orders, value); }

  function session() { return getJSON(KEYS.session, null); }
  function setSession(value) { setJSON(KEYS.session, value); }
  function logout() { localStorage.removeItem(KEYS.session); }

  function currentUser() {
    const s = session();
    if (!s?.userId) return null;
    return users().find(u => u.id === s.userId && u.active !== false) || null;
  }

  async function register({ name, email, password }) {
    const list = users();
    const normalized = email.trim().toLowerCase();

    if (list.some(u => u.email.toLowerCase() === normalized)) {
      throw new Error("Ese correo ya está registrado.");
    }

    const user = {
      id: uuid("usr_"),
      name: name.trim(),
      email: normalized,
      password_hash: await sha256(password),
      role: "customer",
      active: true,
      created_at: new Date().toISOString()
    };

    list.push(user);
    saveUsers(list);
    setSession({ userId: user.id });
    return user;
  }

  async function createAdmin({ name, email, password }) {
    if (localStorage.getItem(KEYS.adminSetup)) {
      throw new Error("El administrador ya fue configurado en este navegador.");
    }

    const list = users();
    const normalized = email.trim().toLowerCase();
    const user = {
      id: uuid("adm_"),
      name: name.trim(),
      email: normalized,
      password_hash: await sha256(password),
      role: "admin",
      active: true,
      created_at: new Date().toISOString()
    };

    list.push(user);
    saveUsers(list);
    localStorage.setItem(KEYS.adminSetup, "1");
    setSession({ userId: user.id });
    return user;
  }

  async function login(email, password) {
    const normalized = email.trim().toLowerCase();
    const hash = await sha256(password);
    const user = users().find(
      u => u.email.toLowerCase() === normalized &&
           u.password_hash === hash &&
           u.active !== false
    );

    if (!user) throw new Error("Correo o contraseña incorrectos.");
    setSession({ userId: user.id });
    return user;
  }

  function requireRole(role, loginUrl = "login.html") {
    const user = currentUser();
    if (!user) {
      location.href = loginUrl;
      return null;
    }
    if (user.role !== role) {
      location.href = role === "admin" ? "../cuenta.html" : "admin/index.html";
      return null;
    }
    return user;
  }

  function createOrder({ productId, qty, address, notes }) {
    const user = currentUser();
    if (!user || user.role !== "customer") throw new Error("Debes iniciar sesión como cliente.");

    const pList = products();
    const product = pList.find(p => p.id === productId && p.active !== false);
    if (!product) throw new Error("Producto no disponible.");

    qty = Math.max(1, Math.min(20, Number(qty || 1)));
    if (qty > Number(product.stock || 0)) throw new Error("No hay suficiente existencia.");

    const order = {
      id: "AUR-" + Math.random().toString(16).slice(2, 10).toUpperCase(),
      user_id: user.id,
      customer_name: user.name,
      customer_email: user.email,
      product_id: product.id,
      product_name: product.name,
      presentation: product.presentation,
      qty,
      unit_price: Number(product.price),
      total: Number(product.price) * qty,
      address: address.trim(),
      notes: notes.trim(),
      status: "Pendiente",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const oList = orders();
    oList.push(order);
    saveOrders(oList);

    product.stock = Math.max(0, Number(product.stock) - qty);
    saveProducts(pList);

    return order;
  }

  function updateOrderStatus(orderId, status) {
    const list = orders();
    const order = list.find(o => o.id === orderId);
    if (!order) return false;
    order.status = status;
    order.updated_at = new Date().toISOString();
    saveOrders(list);
    return true;
  }

  function updateProduct(id, patch) {
    const list = products();
    const p = list.find(item => item.id === id);
    if (!p) return false;
    Object.assign(p, patch);
    saveProducts(list);
    return true;
  }

  function toggleUser(id) {
    const list = users();
    const user = list.find(u => u.id === id);
    if (!user || user.role === "admin") return false;
    user.active = user.active === false ? true : false;
    saveUsers(list);
    return true;
  }

  function resetDemoData() {
    localStorage.removeItem(KEYS.products);
    localStorage.removeItem(KEYS.users);
    localStorage.removeItem(KEYS.orders);
    localStorage.removeItem(KEYS.session);
    localStorage.removeItem(KEYS.adminSetup);
    init();
  }

  init();

  return {
    KEYS, products, users, orders, saveProducts, currentUser, session, logout,
    register, createAdmin, login, requireRole, createOrder, updateOrderStatus,
    updateProduct, toggleUser, resetDemoData
  };
})();
