# MOPAK Module — Integration Guide

## 1. Copy folder
Copy `src/modules/mopak/` into the project at `src/modules/mopak/`.

## 2. Add routes to App.jsx
Add these imports:
```js
import MopakLayout from './modules/mopak/pages/MopakLayout';
import MopakDashboardPage from './modules/mopak/pages/MopakDashboardPage';
import StanjePage from './modules/mopak/pages/StanjePage';
import TrebovanjaPage from './modules/mopak/pages/TrebovanjaPage';
import NabavkaPage from './modules/mopak/pages/NabavkaPage';
import ZadaciPage from './modules/mopak/pages/ZadaciPage';
```

Add this route block inside the `/admin` route:
```jsx
<Route path="mopak" element={<ProtectedRoute module="magacin"><MopakLayout /></ProtectedRoute>}>
  <Route index element={<Navigate to="dashboard" replace />} />
  <Route path="dashboard" element={<MopakDashboardPage />} />
  <Route path="stanje" element={<StanjePage />} />
  <Route path="trebovanja" element={<TrebovanjaPage />} />
  <Route path="nabavka" element={<NabavkaPage />} />
  <Route path="zadaci" element={<ZadaciPage />} />
</Route>
```

## 3. Add sidebar entry in Sidebar.jsx
Replace "Magacin & Stanje" entry with:
```js
{ icon: Package, label: 'MOPAK', path: '/admin/mopak', module: 'magacin' }
```

## 4. Add breadcrumb in AdminLayout.jsx
In the breadcrumb label map, add:
```js
'mopak': 'MOPAK',
```

## 5. Connect to Supabase
Replace mock data imports in page components with real Supabase queries.
See `services/mopakService.js` for the API contract (function signatures and expected return types).
