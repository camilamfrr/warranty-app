import { Outlet } from "react-router-dom";
import Topbar from "../components/Topbar";
import ErrorBoundary from "../../../shared/components/ErrorBoundary";

export default function HomeLayout() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#CBE9FB] text-[#071F4A]">
      <Topbar />

      <ErrorBoundary>
        <main className="flex-1">
          <Outlet />
        </main>
      </ErrorBoundary>
    </div>
  );
}
