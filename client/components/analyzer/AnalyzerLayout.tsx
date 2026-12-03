import { Outlet } from "react-router-dom";

export default function AnalyzerLayout() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl xl:max-w-[1400px]">
      <Outlet />
    </div>
  );
}
