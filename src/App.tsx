import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/Home/HomePage';

const FleetPage = lazy(() =>
  import('./pages/Fleet/FleetPage').then((m) => ({ default: m.FleetPage }))
);
const VehicleDetailPage = lazy(() =>
  import('./pages/Fleet/VehicleDetailPage').then((m) => ({ default: m.VehicleDetailPage }))
);
const PackagesPage = lazy(() =>
  import('./pages/Packages/PackagesPage').then((m) => ({ default: m.PackagesPage }))
);
const PackageDetailPage = lazy(() =>
  import('./pages/Packages/PackageDetailPage').then((m) => ({ default: m.PackageDetailPage }))
);
const BookingPage = lazy(() =>
  import('./pages/Booking/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const ConfirmationPage = lazy(() =>
  import('./pages/Confirmation/ConfirmationPage').then((m) => ({ default: m.ConfirmationPage }))
);
const ContactPage = lazy(() =>
  import('./pages/Contact/ContactPage').then((m) => ({ default: m.ContactPage }))
);

const AdminLayout = lazy(() =>
  import('./layouts/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/Admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminBookingsPage = lazy(() =>
  import('./pages/Admin/AdminBookingsPage').then((m) => ({ default: m.AdminBookingsPage }))
);
const AdminFleetPage = lazy(() =>
  import('./pages/Admin/AdminFleetPage').then((m) => ({ default: m.AdminFleetPage }))
);
const AdminDriversPage = lazy(() =>
  import('./pages/Admin/AdminDriversPage').then((m) => ({ default: m.AdminDriversPage }))
);
const AdminTripsPage = lazy(() =>
  import('./pages/Admin/AdminTripsPage').then((m) => ({ default: m.AdminTripsPage }))
);
const AdminPaymentsPage = lazy(() =>
  import('./pages/Admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage }))
);
const AdminDocumentsPage = lazy(() =>
  import('./pages/Admin/AdminDocumentsPage').then((m) => ({ default: m.AdminDocumentsPage }))
);

const PageFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[#FAFAF7] text-sm font-semibold text-[#687386]">
    Loading experience...
  </div>
);

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Customer-Facing Website */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/fleet" element={<FleetPage />} />
              <Route path="/fleet/:vehicleId" element={<VehicleDetailPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/packages/:packageId" element={<PackageDetailPage />} />
              <Route path="/book" element={<BookingPage />} />
              <Route path="/booking/confirmation" element={<ConfirmationPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* Operations Admin Dashboard */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="fleet" element={<AdminFleetPage />} />
              <Route path="drivers" element={<AdminDriversPage />} />
              <Route path="trips" element={<AdminTripsPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="documents" element={<AdminDocumentsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
