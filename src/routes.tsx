import { createBrowserRouter } from "react-router";
import App from "./pages/App/App";
import Loading from "./pages/App/Loading";
import { loaderApp } from "./pages/App/loader";
import { actionApp } from "./pages/App/actions";
import ErrorPage from "./pages/ErrorPage";
import LoginPage from "./pages/Login/Login";
import { loaderLogin } from "./pages/Login/loader";
import NotFound from "./pages/NotFound";
import TeamPage from "./pages/Team/Team";
import { actionTeam } from "./pages/Team/actions";
import { loaderTeam } from "./pages/Team/loader";

const router = createBrowserRouter([
  {
    path: "/",
    HydrateFallback: Loading,
    errorElement: <ErrorPage />,
    loader: loaderApp,
    action: actionApp,
    element: <App />,
  },
  {
    path: "/team",
    HydrateFallback: Loading,
    errorElement: <ErrorPage />,
    loader: loaderTeam,
    action: actionTeam,
    element: <TeamPage />,
  },
  {
    path: "/login",
    HydrateFallback: Loading,
    errorElement: <ErrorPage />,
    element: <LoginPage />,
    loader: loaderLogin,
  },
  {
    path: "*",
    element: <NotFound />,
  }
]);

export { router };
