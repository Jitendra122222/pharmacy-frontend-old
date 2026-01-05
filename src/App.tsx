import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, App as AntApp } from 'antd';
import { Login } from './pages/auth/Login';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/dashboard/Dashboard';

// Master Data Pages
import { Drugs } from './pages/master/Drugs';
import { Suppliers } from './pages/master/Suppliers';
import { Doctors } from './pages/master/Doctors';
import { Companies } from './pages/master/Companies';
import { Categories } from './pages/master/Categories';
import { Customers } from './pages/master/Customers';
import { HsnCodes } from './pages/master/HsnCodes';
import { Products } from './pages/master/Products';

// Inventory & Operations Pages
import { Inventory } from './pages/inventory/Inventory';
import { Expiry } from './pages/inventory/Expiry';
import { Warehouses } from './pages/inventory/Warehouses';
import { Batches } from './pages/inventory/Batches';
import { Purchase } from './pages/operations/Purchase';
import { Sales } from './pages/operations/Sales';
import { Returns } from './pages/operations/Returns';
import { StockAdjustment } from './pages/operations/StockAdjustment';
import { POS } from './pages/pos/POS';

// Financial Pages
import { GST } from './pages/finance/GST';
import { Payments } from './pages/finance/Payments';
import { Insurance } from './pages/finance/Insurance';

// Reports & Analytics
import { Analytics } from './pages/reports/Analytics';

// Clinical Pages
import { EPrescription } from './pages/clinical/EPrescription';
import { ClinicalSupport } from './pages/clinical/ClinicalSupport';

// Customer Pages
import { Loyalty } from './pages/customer/Loyalty';

// Tools
import { Barcode } from './pages/tools/Barcode';

// Admin Pages
import { Users } from './pages/admin/Users';
import { Settings } from './pages/admin/Settings';

// Notifications
import { Notifications } from './pages/notifications/Notifications';

import { ProtectedRoute } from './components/auth/ProtectedRoute';
import './App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1890ff',
            borderRadius: 6,
          },
        }}
      >
        <AntApp>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />

              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />

                {/* Master Data Routes */}
                <Route path="master/drugs" element={<Drugs />} />
                <Route path="master/suppliers" element={<Suppliers />} />
                <Route path="master/doctors" element={<Doctors />} />
                <Route path="master/companies" element={<Companies />} />
                <Route path="master/categories" element={<Categories />} />
                <Route path="master/customers" element={<Customers />} />
                <Route path="master/hsn-codes" element={<HsnCodes />} />
                <Route path="master/products" element={<Products />} />

                {/* Inventory Routes */}
                <Route path="inventory" element={<Inventory />} />
                <Route path="inventory/expiry" element={<Expiry />} />
                <Route path="inventory/warehouses" element={<Warehouses />} />
                <Route path="inventory/batches" element={<Batches />} />

                {/* Operations Routes */}
                <Route path="operations/purchase" element={<Purchase />} />
                <Route path="operations/sales" element={<Sales />} />
                <Route path="operations/returns" element={<Returns />} />
                <Route path="operations/stock-adjustment" element={<StockAdjustment />} />

                {/* POS Route */}
                <Route path="pos" element={<POS />} />

                {/* Financial Routes */}
                <Route path="finance/gst" element={<GST />} />
                <Route path="finance/payments" element={<Payments />} />
                <Route path="finance/insurance" element={<Insurance />} />

                {/* Reports Routes */}
                <Route path="reports/analytics" element={<Analytics />} />

                {/* Clinical Routes */}
                <Route path="clinical/eprescription" element={<EPrescription />} />
                <Route path="clinical/support" element={<ClinicalSupport />} />

                {/* Customer Routes */}
                <Route path="customer/loyalty" element={<Loyalty />} />

                {/* Tools Routes */}
                <Route path="tools/barcode" element={<Barcode />} />

                {/* Admin Routes */}
                <Route path="admin/users" element={<Users />} />
                <Route path="admin/settings" element={<Settings />} />

                {/* Notifications Route */}
                <Route path="notifications" element={<Notifications />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AntApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
