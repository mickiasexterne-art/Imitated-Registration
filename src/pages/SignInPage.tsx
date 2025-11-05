import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Clerk removed: Sign-in page now redirects to Enter Scores (no auth required)
const SignInPage = () => {
  const navigate = useNavigate();
  useEffect(() => {
    navigate("/enter-scores", { replace: true });
  }, [navigate]);
  return null;
};

export default SignInPage;


