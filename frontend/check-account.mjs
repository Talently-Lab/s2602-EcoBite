// Self-check with the installed Vite loader; no database, network requests or credentials.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const root = fileURLToPath(new URL('.', import.meta.url));
const storage = new Map();
globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };
const server = await createServer({
  root, configFile: false, envDir: false,
  resolve: { alias: { '@': `${root}src` } },
  define: { 'import.meta.env.VITE_API_URL': JSON.stringify('https://api.example.test/api') },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});
const originalFetch = globalThis.fetch;
try {
  const api = await server.ssrLoadModule('/src/services/account.service.ts');
  const schemas = await server.ssrLoadModule('/src/schemas/account.schema.ts');
  const { menuCategoryLabel, visibleMenuCategories } = await server.ssrLoadModule('/src/lib/menu-categories.ts');
  const menuCategories = ['Bebida', 'Plato Principal', 'Postre', 'ADICIONAL'];
  assert.equal(menuCategoryLabel(' ADICIONAL '), 'Adicional');
  assert.equal(menuCategoryLabel('Plato Principal'), 'Plato principal');
  assert.deepEqual(visibleMenuCategories(menuCategories, null), menuCategories);
  assert.deepEqual(visibleMenuCategories(menuCategories, 'Plato Principal'), ['Plato Principal']);
  assert.deepEqual(visibleMenuCategories(menuCategories, 'Postre'), ['Postre']);
  assert.deepEqual(visibleMenuCategories([], null), []);
  const { useAuthStore } = await server.ssrLoadModule('/src/context/auth-store.ts');
  const serverAuthSnapshot = useAuthStore.getInitialState();
  const { createOrder } = await server.ssrLoadModule('/src/services/checkout.service.ts');
  const id = '7c9e6679-7425-40de-944b-e07fc1f90ae7';
  const zone = { id, name: 'Palermo' };
  const profile = { id, name: 'Cliente', email: 'cliente@example.test', role: 'CLIENTE', phone: null, address: null, habitualZone: null };
  const pagination = { page: 1, limit: 20, total: 1, totalPages: 1 };
  const item = { productId: id, name: 'Bowl', quantity: 2, unitPrice: 100, subtotal: 200 };
  const order = { id, status: 'EN_PREPARACION', createdAt: '2026-11-28T12:00:00.000Z', restaurant: { id, name: 'Restaurante' }, destinationZone: zone, deliveryAddress: 'Corrientes 1234', transportType: 'BICICLETA', total: 200, impact: { distanceKm: 1, co2SavedKg: 0.08, containersAvoided: 2, plasticAvoidedG: 20 }, items: [item] };
  const restaurantOrder = { ...order, customer: { name: 'Cliente' } };
  const impact = { totalCo2SavedKg: 0.08, totalContainersAvoided: 2, totalOrders: 1 };
  const stats = { totalOrders: 1, totalRevenue: 200, totalCo2Saved: 0.08 };
  const request = { id, status: 'PENDIENTE', restaurant: { name: 'Nuevo local', address: 'Corrientes 1234', description: null, email: 'local@example.test', category: 'Comida saludable' }, zone, commitmentAcceptedAt: order.createdAt, submittedAt: order.createdAt, reviewedAt: null };
  const adminRequest = { ...request, applicant: { id, name: 'Cliente', email: profile.email }, reviewedBy: null };
  const ownRestaurant = { id, name: 'RESTO_PRIVADO', address: 'Corrientes 1234', email: 'local@example.test', category: 'Comida saludable', description: null, active: true, isEco: true, zone };
  const productInput = { name: 'Bowl', foodCategory: 'Bowls', price: 100.25, available: true, packagings: [{ packagingId: id, unitsPerPackage: 2 }] };
  const product = { id, name: 'Bowl', category: 'Bowls', price: 100.25, available: true, packagings: [{ id, name: 'Bowl compostable', unitsPerPackage: 2 }] };
  const packaging = { id, name: 'Bowl compostable', traditionalMaterial: 'Plástico', ecoMaterial: 'Cartón', gramsPlasticAvoided: 10, usualUse: null };
  const categories = [{ key: 'COMIDA_SALUDABLE', label: 'Comida saludable' }];
  const requestInput = { name: 'Nuevo local', category: 'COMIDA_SALUDABLE', zoneId: id, address: 'Corrientes 1234', description: '', email: 'local@example.test', commitmentAccepted: true };
  let requests = 0;
  async function expectRequest(call, path, response, { method = 'GET', body, token = 'test-token', status = 200 } = {}) {
    let count = 0;
    globalThis.fetch = async (url, options) => {
      count++; requests++;
      assert.equal(url, `https://api.example.test/api${path}`);
      assert.equal(options.method, method);
      assert.equal(options.headers.Authorization, token ? `Bearer ${token}` : undefined);
      if (method === 'POST' || method === 'PATCH') assert.equal(options.headers['Content-Type'], 'application/json');
      assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
      return Response.json(response, { status });
    };
    const result = await call();
    assert.equal(count, 1);
    return result;
  }
  await expectRequest(() => api.getOrders('test-token', 2), '/orders?page=2&limit=20', { data: [order], pagination: { ...pagination, page: 2 } });
  assert.equal((await expectRequest(() => api.getOrder('test-token', id), `/orders/${id}`, { order })).id, id);
  assert.deepEqual(await expectRequest(() => api.getImpact('test-token'), '/users/me/impact', { impact }), impact);
  await expectRequest(() => api.updateProfile('test-token', { phone: ' ', address: ' ', zoneId: '', role: 'ADMIN_PLATAFORMA' }), '/users/me', { user: profile }, { method: 'PATCH', body: { phone: null, address: null, zoneId: null } });
  await expectRequest(() => api.updateProfile('test-token', { phone: '123', address: ' Corrientes 1234 ', zoneId: id }), '/users/me', { user: profile }, { method: 'PATCH', body: { phone: '123', address: 'Corrientes 1234', zoneId: id } });
  await expectRequest(api.getCategories, '/restaurant-categories', { categories }, { token: null });
  assert.equal(await expectRequest(() => api.getOwnRequest('test-token'), '/restaurant-requests/me', { request: null }), null);
  await expectRequest(() => api.getOwnRequest('test-token'), '/restaurant-requests/me', { request });
  const { description: _description, ...requestBody } = requestInput;
  await expectRequest(() => api.submitRestaurantRequest('test-token', { ...requestInput, role: 'ADMIN_PLATAFORMA' }), '/restaurant-requests', { request }, { method: 'POST', body: requestBody, status: 201 });
  await expectRequest(() => api.getOwnRestaurant('test-token'), '/restaurants/me', { restaurant: ownRestaurant });
  await expectRequest(() => api.getRestaurantOrders('test-token', 1), '/restaurants/me/orders?page=1&limit=20', { data: [restaurantOrder], pagination });
  await expectRequest(() => api.getProducts('test-token', 1), '/restaurants/me/products?page=1&limit=20', { data: [product], pagination });
  await expectRequest(api.getPackagings, '/packagings', { packagings: [packaging] }, { token: null });
  await expectRequest(() => api.createProduct('test-token', { ...productInput, restaurantId: 'ignored' }), '/restaurants/me/products', { product }, { method: 'POST', body: productInput, status: 201 });
  await expectRequest(() => api.getStats('test-token'), '/dashboard/stats', stats);
  await expectRequest(() => api.getAdminRequests('test-token', 2, 'TODAS'), '/admin/restaurant-requests?page=2&limit=20&status=TODAS', { data: [adminRequest], pagination: { ...pagination, page: 2 } });
  await expectRequest(() => api.getAdminRequest('test-token', id), `/admin/restaurant-requests/${id}`, { request: adminRequest });
  for (const action of ['approve', 'reject']) await expectRequest(() => api.reviewRequest('test-token', { id, action }), `/admin/restaurant-requests/${id}/${action}`, { request: { ...adminRequest, status: action === 'approve' ? 'APROBADA' : 'RECHAZADA' } }, { method: 'POST', body: {} });
  const cartItem = { ...item, restaurantId: id, restaurantName: 'Restaurante', price: 1, image: 'image.webp' };
  for (const status of [201, 200]) await expectRequest(() => createOrder({ items: [cartItem], destinationZoneId: id, deliveryAddress: ' Corrientes 1234 ' }, 'test-token'), '/orders', { order }, { method: 'POST', status, body: { restaurantId: id, destinationZoneId: id, deliveryAddress: 'Corrientes 1234', transportType: 'BICICLETA', items: [{ productId: id, quantity: 2 }] } });
  globalThis.fetch = async () => { throw new Error('Unexpected request'); };
  await assert.rejects(api.createProduct('test-token', { ...productInput, price: 1.234 }));
  await assert.rejects(api.submitRestaurantRequest('test-token', { ...requestInput, commitmentAccepted: false }));
  await assert.rejects(createOrder({ items: [cartItem, { ...cartItem, restaurantId: 'other' }], destinationZoneId: id, deliveryAddress: 'Street' }, 'test-token'), /un solo restaurante/);
  assert.equal(schemas.productFormSchema.safeParse({ ...productInput, packagings: [] }).success, false);
  assert.equal(schemas.productFormSchema.safeParse({ ...productInput, packagings: [...productInput.packagings, ...productInput.packagings] }).success, false);
  assert.equal(schemas.productFormSchema.safeParse({ ...productInput, packagings: [{ packagingId: id, unitsPerPackage: 0 }] }).success, false);
  const login = (role = 'CLIENTE') => useAuthStore.getState().setSession({ accessToken: 'test-token', expiresIn: 3600, user: { ...profile, role } });
  login();
  for (const status of [400, 403, 404, 409, 500]) {
    globalThis.fetch = async () => Response.json({ error: `Error ${status}` }, { status });
    await assert.rejects(api.getImpact('test-token'), new RegExp(`Error ${status}`));
  }
  globalThis.fetch = async () => Response.json({ impact: {} });
  await assert.rejects(api.getImpact('test-token'), /formato esperado/);
  globalThis.fetch = async () => new Response('not JSON', { status: 502 });
  await assert.rejects(api.getImpact('test-token'), /completar la operación/);
  globalThis.fetch = async () => { throw new TypeError('Network failure'); };
  await assert.rejects(api.getImpact('test-token'), /conectar/);
  globalThis.fetch = async () => Response.json({}, { status: 401 });
  await assert.rejects(api.getImpact('old-token'), /sesión venció/);
  assert.ok(useAuthStore.getState().session, 'An old response must not log out a new session');
  await assert.rejects(api.getImpact('test-token'), /sesión venció/);
  assert.equal(useAuthStore.getState().session, null);

  let screens = 0;
  async function renderPage(file, path, route, role, entries = [], state) {
    screens++;
    if (role) login(role); else useAuthStore.getState().clearSession();
    // Zustand's server snapshot must reflect the simulated session in this check.
    serverAuthSnapshot.session = useAuthStore.getState().session;
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, gcTime: Infinity, retry: false } } });
    if (role) client.setQueryData(['profile', id, 'test-token'], { ...profile, role });
    for (const [key, data] of entries) client.setQueryData(key, data);
    const { default: Page } = await server.ssrLoadModule(`/src/pages/${file}.tsx`);
    const markup = renderToString(React.createElement(QueryClientProvider, { client }, React.createElement(MemoryRouter, { initialEntries: [{ pathname: path, state }] }, React.createElement(Routes, null, React.createElement(Route, { path: route, element: React.createElement(Page) })))));
    if (markup.includes('<footer')) assert.match(markup, /<main[^>]*class="[^"]*min-h-svh/);
    if (file === 'Voucher') assert.equal(client.getQueryCache().getAll().length, 0, 'Confirmation must not start GET queries');
    client.clear();
    return markup;
  }
  const key = (...parts) => ['account', 'test-token', ...parts];
  const restaurantMenu = await renderPage('RestaurantDetail', `/catalog/${id}`, '/catalog/:id', null, [[['restaurants', 'detail', id], {
    id, name: 'Local de prueba', category: 'Comida casera', isEco: true, description: null, imageUrl: null, tag: null, zone,
    products: menuCategories.map((category, index) => ({ id: `${id}-${index}`, name: `Producto ${index}`, category, price: 100, available: true })),
  }]]);
  assert.match(restaurantMenu, /aria-pressed="true"[^>]*>Todos/);
  assert.match(restaurantMenu, />Adicional</);
  assert.doesNotMatch(restaurantMenu, /ADICIONAL|href="#menu-category/);
  for (let index = 0; index < menuCategories.length; index++) assert.match(restaurantMenu, new RegExp(`Producto ${index}`));
  const profilePage = await renderPage('Profile', '/profile', '/profile', 'CLIENTE', [[['zones'], [{ ...zone, comuna: 1, distanceKm: 1 }]]]);
  assert.match(profilePage, /Guardar perfil/);
  assert.match(profilePage, /Tu cuenta/);
  assert.match(profilePage, /Tus datos de entrega/);
  assert.match(profilePage, /cliente@example.test/);
  assert.doesNotMatch(profilePage, /Mis pedidos|Mi impacto|Mi solicitud|Actualizar datos|aria-label="Mi cuenta"/);
  const { CheckoutSummary } = await server.ssrLoadModule('/src/components/CheckoutSummary.tsx');
  const summaryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, gcTime: Infinity, retry: false } } });
  const habitualZone = { id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d', name: 'Belgrano' };
  summaryClient.setQueryData(['profile', id, 'test-token'], { ...profile, habitualZone });
  summaryClient.setQueryData(['zones'], [{ ...zone, distanceKm: 1 }, { ...habitualZone, distanceKm: 2 }]);
  const summary = renderToString(React.createElement(QueryClientProvider, { client: summaryClient }, React.createElement(CheckoutSummary, {
    direccion: 'Corrientes 1234', destinationZoneId: id, metodoPago: 'paypal', onBack() {}, onPay() {},
  })));
  assert.match(summary, /Corrientes 1234/);
  assert.match(summary, /Barrio<\/dt><dd[^>]*>Palermo<\/dd>/);
  assert.doesNotMatch(summary, /Belgrano/);
  summaryClient.clear();
  for (const file of ['src/router.tsx', 'src/components/Navbar.tsx', 'src/components/AccountPage.tsx', 'src/components/Footer.tsx']) {
    const source = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /["']\/(?:orders(?:\/:id)?|my-impact|restaurant-request)["']/);
  }
  const denied = await renderPage('RestaurantPanel', '/restaurant', '/restaurant', 'CLIENTE');
  assert.match(denied, /no tiene acceso/); assert.doesNotMatch(denied, /RESTO_PRIVADO|Crear producto/);
  assert.match(await renderPage('Admin', '/admin', '/admin', 'CLIENTE'), /no tiene acceso/);
  assert.match(await renderPage('Profile', '/profile', '/profile', null), /Iniciar sesión/);
  const inactive = await renderPage('RestaurantPanel', '/restaurant', '/restaurant', 'RESTAURANTE_ADMIN', [[key('restaurant'), { ...ownRestaurant, active: false }]]);
  assert.match(inactive, /Restaurante inactivo/); assert.doesNotMatch(inactive, /Crear producto/);
  assert.match(await renderPage('RestaurantPanel', '/restaurant', '/restaurant', 'RESTAURANTE_ADMIN', [[key('restaurant'), ownRestaurant], [key('restaurant-orders', 1), { data: [restaurantOrder], pagination }], [key('products', 1), { data: [product], pagination }], [['packagings'], [packaging]]]), /Crear producto/);
  assert.match(await renderPage('Admin', '/admin', '/admin', 'ADMIN_PLATAFORMA', [[key('stats'), stats], [key('requests', 1, 'PENDIENTE'), { data: [adminRequest], pagination }]]), /Revisar solicitud/);
  assert.match(await renderPage('AdminRequestDetail', `/admin/restaurant-requests/${id}`, '/admin/restaurant-requests/:id', 'ADMIN_PLATAFORMA', [[key('request', id), adminRequest]]), /Rechazar/);
  const reviewed = await renderPage('AdminRequestDetail', `/admin/restaurant-requests/${id}`, '/admin/restaurant-requests/:id', 'ADMIN_PLATAFORMA', [[key('request', id), { ...adminRequest, status: 'APROBADA' }]]);
  assert.doesNotMatch(reviewed, />Rechazar</);
  const confirmation = await renderPage('Voucher', `/voucher/${id}`, '/voucher/:id', null, [], order);
  assert.match(confirmation, /Pedido registrado/);
  assert.match(confirmation, /En preparación/);
  assert.match(confirmation, /0,08/);
  assert.doesNotMatch(confirmation, /Mi cuenta|Actualizar datos|Ver detalle del pedido|<header|<footer/);
  for (const state of [undefined, {}, { ...order, id: 'other-order' }]) {
    const missing = await renderPage('Voucher', `/voucher/${id}`, '/voucher/:id', null, [], state);
    assert.match(missing, /No hay datos de confirmación/);
    assert.doesNotMatch(missing, /Pedido registrado/);
  }
  console.log(`OK: ${requests} solicitudes simuladas; contratos, JWT, paginación, payloads mínimos, validaciones, errores, sesión y ${screens} escenarios de pantallas/permisos.`);
} finally {
  globalThis.fetch = originalFetch;
  await server.close();
}
