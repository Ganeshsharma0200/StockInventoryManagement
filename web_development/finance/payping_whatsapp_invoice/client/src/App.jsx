import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { PublicLayout } from "./components/PublicLayout.jsx";
import { AdminPage } from "./pages/AdminPage.jsx";
import { BillingPage } from "./pages/BillingPage.jsx";
import { BusinessProfilePage } from "./pages/BusinessProfilePage.jsx";
import { ContactPage } from "./pages/ContactPage.jsx";
import { CustomersPage } from "./pages/CustomersPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { FeaturesPage } from "./pages/FeaturesPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { InvoiceDetailPage } from "./pages/InvoiceDetailPage.jsx";
import { InvoiceFormPage } from "./pages/InvoiceFormPage.jsx";
import { InvoicesPage } from "./pages/InvoicesPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { PricingPage } from "./pages/PricingPage.jsx";
import { RegisterPage } from "./pages/RegisterPage.jsx";
import { ReportsPage } from "./pages/ReportsPage.jsx";
import { SettingsPage } from "./pages/SettingsPage.jsx";

export function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="features" element={<FeaturesPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="invoices/new" element={<InvoiceFormPage />} />
          <Route path="invoices/:id" element={<InvoiceDetailPage />} />
          <Route path="invoices/:id/edit" element={<InvoiceFormPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="business" element={<BusinessProfilePage />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
