import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ApiDocs from "./pages/ApiDocs";
import BrandingSettings from "./pages/BrandingSettings";
import WebhookSettings from "./pages/WebhookSettings";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import IntegrationSettings from "./pages/IntegrationSettings";
import RecordingLibrary from "./pages/RecordingLibrary";
import AuditLog from "./pages/AuditLog";
import ReportScheduler from "./pages/ReportScheduler";
import TemplateBuilder from "./pages/TemplateBuilder";
import TemplateManager from "./pages/TemplateManager";
import ZapierSettings from "./pages/ZapierSettings";
import RetentionPolicies from "./pages/RetentionPolicies";
import ComplianceReports from "./pages/ComplianceReports";
import RateLimitMonitoring from "./pages/RateLimitMonitoring";
import OperatorDashboard from "./pages/OperatorDashboard";
import OperatorLinks from "./pages/OperatorLinks";
import AdminOperatorDashboard from "./pages/AdminOperatorDashboard";
import AdminEnhancedDashboard from "./pages/AdminEnhancedDashboard";
import OperatorPerformanceDashboard from "./pages/OperatorPerformanceDashboard";
import OnboardingGuide from "./pages/OnboardingGuide";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/operator-dashboard" component={OperatorDashboard} />
      <Route path="/operator-links" component={OperatorLinks} />
      <Route path="/admin-operators" component={AdminOperatorDashboard} />
      <Route path="/admin-enhanced" component={AdminEnhancedDashboard} />
      <Route path="/performance" component={OperatorPerformanceDashboard} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/api-docs" component={ApiDocs} />
      <Route path="/branding" component={BrandingSettings} />
      <Route path="/webhooks" component={WebhookSettings} />
      <Route path="/analytics" component={AnalyticsDashboard} />
      <Route path="/integrations" component={IntegrationSettings} />
      <Route path="/library" component={RecordingLibrary} />
      <Route path="/audit-log" component={AuditLog} />
      <Route path="/reports" component={ReportScheduler} />
      <Route path="/template-builder" component={TemplateBuilder} />
      <Route path="/templates" component={TemplateManager} />
      <Route path="/zapier" component={ZapierSettings} />
      <Route path="/retention-policies" component={RetentionPolicies} />
      <Route path="/compliance-reports" component={ComplianceReports} />
      <Route path="/rate-limit-monitoring" component={RateLimitMonitoring} />
      <Route path="/onboarding" component={OnboardingGuide} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
