import { useEffect, useState } from "react";
import "./App.css";
import FlexContainer from "./components/helpercomponents/commonhelper/FlexContainer";
import DarkModeToggle from "./components/helpercomponents/commonhelper/DarkModeToggle";
import { useDarkModeStore } from "./store/darkModeStore";
import { Route, Routes } from "react-router";
import Home from "./components/MainPages/Home";
import Workings from "./components/MainPages/Workings";
import About from "./components/MainPages/About";
import { ConfigProvider, theme } from "antd";
import MainLayout from "./components/MainLayout";
import Login from "./components/Authentication/Login";
import ProtectedRoute from "./components/Authentication/ProtectedRoute";
import ClientProfile from "./components/Client/ClientProfile";
import { useLogin } from "./contexts/LoginContext";
import { Navigate } from "react-router";
import EditClientProfile from "./components/Client/Modals/EditClientProfile";
import ClientLayout from "./components/Client/ClientLayout";
import CreatedJobs from "./components/Client/CreatedJobs";
import CompletedJobs from "./components/Client/CompletedJobs";
import JobDetails from "./components/Job/JobDetails";
import InspectorProfile from "./components/Inspector/InspectorProfile";
import CreateJobModal from "./components/Client/Modals/CreateJobModal";
import InspectorLayout from "./components/Inspector/InspectorLayout";
import InspectorJobs from "./components/Inspector/InspectorJobs";
import InspectorCompletedJobs from "./components/Inspector/InspectorCompletedJobs";
import LiveJobs from "./components/Job/LiveJobs";
import PersistRoute from "./components/PersistRoute";
import EditInspector from "./components/Inspector/Modals/EditInspector";
import JobInitialCheck from "./components/Job/JobInitialCheck";
import JobFinalCheck from "./components/Job/JobFinalCheck";
import AddInspectionItem from "./components/Job/Modals/AddInspectionItem";
import Loader from "./components/helpercomponents/loadingHelper/Loader";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faPlus, faSave } from "@fortawesome/free-solid-svg-icons";
import ViewInitialCheck from "./components/Job/ViewChecks/ViewInitialCheck";
import ViewFinalCheck from "./components/Job/ViewChecks/ViewFinalCheck";
import ViewTotalReport from "./components/Job/ViewChecks/ViewTotalReport";
library.add(faPlus, faSave);
import { Buffer } from "buffer";

function App() {
  const { isLoggedIn } = useLogin();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const [restorationComplete, setRestorationComplete] = useState(false);

  if (typeof window !== "undefined" && !(window as any).Buffer) {
    (window as any).Buffer = Buffer;
  }


  useEffect(() => {
    document.body.className = isDarkMode ? "dark-mode" : "light-mode";
  }, [isDarkMode]);

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorBgContainer: isDarkMode ? "#141414" : "#fff",
          colorText: isDarkMode ? "#fff" : "#000",
        },
      }}
    >
      <div className={isDarkMode ? "dark-mode" : "light-mode"}>
        <FlexContainer
          flexDirection="row"
          justifyContent="flex-end"
          alignItems="flex-end"
          style={{
            background: isDarkMode ? "#1f1f1f" : "#f0f2f5",
            padding: "10px",
          }}
        >
          <DarkModeToggle />
        </FlexContainer>
        {/* Call PersistRoute and pass the setter */}
        <PersistRoute setRestorationComplete={setRestorationComplete} />
        {/* Show a loader until the restoration is complete */}
        {!restorationComplete ? (
          <div style={{ textAlign: "center", marginTop: "50px" }}>
            <Loader />
          </div>
        ) : (
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/workings" element={<Workings />} />
              <Route
                path="/about"
                element={
                  <ProtectedRoute allowedRoles={["client", "inspector"]}>
                    <About />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="/login" element={<Login />} />
            <Route
              path="/client/:clientID"
              element={
                isLoggedIn ? (
                  <ClientProfile />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/client/:clientID/edit-client"
              element={
                isLoggedIn ? (
                  <EditClientProfile />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              element={
                isLoggedIn ? <ClientLayout /> : <Navigate to="/login" replace />
              }
            >
              <Route
                path="/client/:clientID/client-jobs"
                element={<CreatedJobs />}
              />
              <Route
                path="/client/:clientID/completed-jobs"
                element={<CompletedJobs />}
              />
              <Route
                path="/client/:clientID/job/:jobID"
                element={<JobDetails />}
              />
              <Route
                path="/client/:clientID/create-job"
                element={<CreateJobModal />}
              />
            </Route>
            <Route
              path="/inspector/:inspectorID"
              element={
                isLoggedIn ? (
                  <InspectorProfile />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/inspector/:inspectorID/edit"
              element={
                isLoggedIn ? (
                  <EditInspector />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              element={
                isLoggedIn ? (
                  <InspectorLayout />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            >
              <Route
                path="/inspector/:inspectorID/inspector-jobs"
                element={<InspectorJobs />}
              />
              <Route
                path="/inspector/:inspectorID/completed-jobs"
                element={<InspectorCompletedJobs />}
              />
              <Route
                path="/inspector/:inspectorID/live-jobs"
                element={<LiveJobs />}
              />
              <Route
                path="/inspector/:inspectorID/job/:jobID"
                element={<JobDetails />}
              />
            </Route>

            <Route
              path="/inspector/:inspectorID/jobs/:jobID/initial-check"
              element={
                isLoggedIn ? (
                  <JobInitialCheck />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/inspector/:inspectorID/jobs/:jobID/inspection/:inspectionID/:check/add-item"
              element={
                isLoggedIn ? (
                  <AddInspectionItem />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/inspector/:inspectorID/jobs/:jobID/final-check"
              element={
                isLoggedIn ? (
                  <JobFinalCheck />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/inspector/:inspectorID/jobs/:jobID/report"
              element={
                isLoggedIn ? (
                  <ViewTotalReport />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/client/:clientID/jobs/:jobID/initial-check"
              element={
                isLoggedIn ? (
                  <ViewInitialCheck />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/client/:clientID/jobs/:jobID/final-check"
              element={
                isLoggedIn ? (
                  <ViewFinalCheck />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/client/:clientID/jobs/:jobID/report"
              element={
                isLoggedIn ? (
                  <ViewTotalReport />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>
        )}
      </div>
    </ConfigProvider>
  );
}

export default App;
