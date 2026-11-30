import { Link } from "react-router-dom";
import UploadErrorNotice from "@/components/analyzer/UploadErrorNotice";
import { useSyncExternalStore } from "react";
import { getAnalysisErrorCode, subscribeToSelectedScreenshot } from "@/lib/analyzer-upload-store";

export default function AnalyzerError() {
  const code = useSyncExternalStore(subscribeToSelectedScreenshot, getAnalysisErrorCode);
  return (
    <section className="flex flex-col items-center gap-8 px-2 py-10 text-center md:py-14">
      <div className="w-full max-w-xl">
        <UploadErrorNotice code={code} />
      </div>
      <Link
        to="/analyzer/upload"
        className="rounded-xl bg-primary px-6 py-3 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:bg-primary/90"
      >
        Try again
      </Link>
    </section>
  );
}
