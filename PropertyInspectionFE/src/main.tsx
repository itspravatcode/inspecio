import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ClientsProvider } from "./contexts/ClientContext.tsx";
import { InspectorsProvider } from "./contexts/InspectorContext.tsx";
import { JobsProvider } from "./contexts/JobsContext.tsx";
import { LoginProvider } from "./contexts/LoginContext.tsx";
import { RegistrationProvider } from "./contexts/RegistrationContext.tsx";
import { CreateJobProvider } from "./contexts/CreateJobContext.tsx";
import { InspectionProvider } from "./contexts/InspectionContext.tsx";


const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <RegistrationProvider>
      <ClientsProvider>
        <InspectorsProvider>
          <JobsProvider>
            <CreateJobProvider>
              <LoginProvider>
                <InspectionProvider>
                  <BrowserRouter>
                    <App />
                  </BrowserRouter>
                </InspectionProvider>
              </LoginProvider>
            </CreateJobProvider>
          </JobsProvider>
        </InspectorsProvider>
      </ClientsProvider>
    </RegistrationProvider>
  </QueryClientProvider>
);
