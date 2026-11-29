import { Alert, Result } from "antd";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { inspectionApi } from "../../api/endpoints";
import { ErrorState, FullPageSpinner } from "../../components/Feedback";
import { ReportView } from "../../components/ReportView";
import { PublicFooter, PublicHeader } from "../../layouts/PublicLayout";
import "./public.css";
import axios from "axios";

/** Read-only report opened from a share link; no account needed. */
export default function PublicReportPage() {
  const token = useParams().token ?? "";
  const report = useQuery({ queryKey: ["public-report", token], queryFn: () => inspectionApi.publicReport(token), retry: false });

  const notFound = axios.isAxiosError(report.error) && report.error.response?.status === 404;

  return (
    <div className="pub">
      <PublicHeader nav={false} />
      <main className="pub-container" style={{ paddingTop: 32, paddingBottom: 64 }}>
        {report.isLoading ? (
          <FullPageSpinner />
        ) : notFound ? (
          <Result status="404" title="This link isn't available" subTitle="The report may have been unshared by its owner." />
        ) : report.error || !report.data ? (
          <ErrorState error={report.error} onRetry={report.refetch} />
        ) : (
          <>
            <Alert
              className="no-print"
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
              message="Shared inspection report"
              description="You're viewing a read-only copy shared by the property's client. Contact and payment details are hidden."
            />
            <ReportView report={report.data} />
          </>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
