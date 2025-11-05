import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import EnterScores from "./pages/EnterScores";
import Result from "./pages/Result";
import UnderDevelopment from "./pages/UnderDevelopment";
import NotFound from "./pages/NotFound";
import PossibleErrors from "./pages/PossibleErrors";
import ComplaintSuccess from "./pages/ComplaintSuccess";
// Clerk authentication removed — app no longer depends on @clerk/clerk-react
import SignInPage from "./pages/SignInPage";
import NoPermission from "./pages/NoPermission";

const queryClient = new QueryClient();

// SSO / Clerk callbacks removed. Keep a simple passthrough component for legacy route.
const SSOCallbackGuard = () => {
  return <SignInPage />;
};


// Authentication removed — render EnterScores directly
const ProtectedEnterScores = () => {
  return <EnterScores />;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <HashRouter>
          <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/result/:admissionNo" element={<Result />} />
              <Route path="/enter-scores" element={<ProtectedEnterScores />} />
              <Route path="/no-permission" element={<NoPermission />} />
              <Route path="/sign-in/*" element={<SSOCallbackGuard />} />
              <Route path="/possible-errors" element={<PossibleErrors />} />
              <Route path="/complaint-success" element={<ComplaintSuccess />} />
              {/* Backwards-compat redirect: handle singular path typo */}
              <Route path="/enter-score" element={<Navigate to="/enter-scores" replace />} />
              <Route path="/under-development" element={<UnderDevelopment />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </HashRouter>
        </TooltipProvider>
      </QueryClientProvider>
  );
};

export default App;
