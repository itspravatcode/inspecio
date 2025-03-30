// PersistRoute.tsx
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";

interface PersistRouteProps {
  setRestorationComplete: (value: boolean) => void;
}

const PersistRoute: React.FC<PersistRouteProps> = ({ setRestorationComplete }) => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const lastPath = localStorage.getItem("lastPath");
    if (lastPath && location.pathname === "/") {
      navigate(lastPath, { replace: true });
    }
    setRestorationComplete(true);
  }, [location, navigate, setRestorationComplete]);

  return null;
};

export default PersistRoute;
