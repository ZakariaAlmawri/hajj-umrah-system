import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { AuthProvider } from './contexts/AuthContext';

// Import Components
import ProtectedRoute from './components/ProtectedRoute'; // <-- 1. تم استيراد المكون الجديد
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';

// System Settings
import CompanyInfo from './components/SystemSettings/CompanyInfo';
import UserManagement from './components/SystemSettings/UserManagement';
import RoleManagement from './components/SystemSettings/RoleManagement';
import FinancialAccounts from './components/SystemSettings/FinancialAccounts';

// Services and Packages
import Hotels from './components/Services/Hotels';
import Transportation from './components/Services/Transportation';
import Catering from './components/Services/Catering';
import OtherServices from './components/Services/OtherServices';
import Packages from './components/Services/Packages';

// Campaigns
import Campaigns from './components/Campaigns/Campaigns';

// Contracts and Customers
import Contracts from './components/Contracts/Contracts';
import Customers from './components/Contracts/Customers';

// Financial Operations
import ReceiptVouchers from './components/Financial/ReceiptVouchers';
import PaymentVouchers from './components/Financial/PaymentVouchers';

// Trip Management
import TripManagement from './components/Trips/TripManagement';
import Groups from './components/Trips/Groups';
import TripPlansManagement from './components/Trips/TripPlansManagement';
import TripPlanEditor from './components/Trips/TripPlanEditor';
import TripStages from './components/Trips/TripStages';
import VisaTracking from './components/Trips/VisaTracking';
import FlightBooking from './components/Trips/FlightBooking';
import GroupMembers from './components/Trips/GroupMembers'; 

// Reports
import FinancialReports from './components/Reports/FinancialReports';
import AdministrativeReports from './components/Reports/AdministrativeReports';

// New Components - Agents, Suppliers, and Invoices
import Agents from './components/Agents/Agents';
import Suppliers from './components/Suppliers/Suppliers';
import AgentInvoices from './components/Invoices/AgentInvoices';
import PurchaseInvoices from './components/Invoices/PurchaseInvoices';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-background">
          <Routes>
            {/* المسار العام والوحيد الذي لا يتطلب تسجيل دخول */}
            <Route path="/login" element={<Login />} />

            {/* -->> 2. تم وضع جميع المسارات الداخلية المحمية هنا <<-- */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />

              {/* System Settings */}
              <Route path="settings/company" element={<CompanyInfo />} />
              <Route path="settings/users" element={<UserManagement />} />
              <Route path="settings/roles" element={<RoleManagement />} />
              <Route path="settings/accounts" element={<FinancialAccounts />} />

              {/* Services */}
              <Route path="services/hotels" element={<Hotels />} />
              <Route path="services/transportation" element={<Transportation />} />
              <Route path="services/catering" element={<Catering />} />
              <Route path="services/other" element={<OtherServices />} />
              <Route path="services/packages" element={<Packages />} />

              {/* Campaigns */}
              <Route path="campaigns" element={<Campaigns />} />

              {/* Contracts */}
              <Route path="contracts" element={<Contracts />} />
              <Route path="customers" element={<Customers />} />

              {/* Financial */}
              <Route path="financial/receipts" element={<ReceiptVouchers />} />
              <Route path="financial/payments" element={<PaymentVouchers />} />

              {/* Agents and Suppliers */}
              <Route path="agents" element={<Agents />} />
              <Route path="suppliers" element={<Suppliers />} />

              {/* Invoices */}
              <Route path="invoices/agents" element={<AgentInvoices />} />
              <Route path="invoices/purchases" element={<PurchaseInvoices />} />

              {/* Trips */}
               <Route path="trips/groups" element={<Groups />} />
              <Route path="trips/groups/:groupId/members" element={<GroupMembers />} />
              <Route path="trips/plans" element={<TripPlansManagement />} />
              <Route path="trips/plans/:planId" element={<TripPlanEditor />} />
              
              <Route path="trips/management" element={<TripManagement />} />

              <Route path="trips/visas" element={<VisaTracking />} />
              <Route path="trips/flights" element={<FlightBooking />} />

              <Route path="trips/:tripId/stages" element={<TripStages />} /> 

              {/* Reports */}
              <Route path="reports/financial" element={<FinancialReports />} />
              <Route path="reports/administrative" element={<AdministrativeReports />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;