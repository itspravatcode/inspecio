import { useParams } from "react-router";
import { useReport } from "../../api/hooks";
import { useAuth } from "../../auth/AuthContext";
import { ErrorState, FullPageSpinner } from "../../components/Feedback";
import { ReportView } from "../../components/ReportView";
import { ShareReportButton } from "../../components/ShareReportButton";

export default function ReportPage() {
  const jobId = Number(useParams().jobId);
  const { user } = useAuth();
  const report = useReport(jobId);

  if (report.isLoading) return <FullPageSpinner />;
  if (report.error || !report.data) return <ErrorState error={report.error} onRetry={report.refetch} />;

  const { job } = report.data;
  return (
    <ReportView
      report={report.data}
      backTo={`/app/jobs/${jobId}`}
      actions={job.client.id === user!.id && <ShareReportButton job={job} />}
    />
  );
}
