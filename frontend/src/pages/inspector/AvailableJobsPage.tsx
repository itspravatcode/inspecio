import { ReloadOutlined } from "@ant-design/icons";
import { App, Button, Col, Popconfirm, Result, Row, Segmented } from "antd";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useAcceptJob, useAvailableJobs } from "../../api/hooks";
import { errorMessage } from "../../api/http";
import type { PackageType } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { EmptyState, ErrorState, FullPageSpinner } from "../../components/Feedback";
import { JobCard } from "../../components/JobCard";
import { PageHeader } from "../../components/PageHeader";
import { formatMoney } from "../../lib/format";

export default function AvailableJobsPage() {
  const { user } = useAuth();
  const approved = user!.inspectorVerified;
  const jobs = useAvailableJobs(approved);
  const accept = useAcceptJob();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState<PackageType | "ALL">("ALL");

  const visible = useMemo(
    () => (jobs.data ?? []).filter((j) => pkg === "ALL" || j.packageType === pkg),
    [jobs.data, pkg],
  );

  const onAccept = (id: number) =>
    accept.mutate(id, {
      onSuccess: (job) => {
        message.success("Job accepted. It's now in your assignments.");
        navigate(`/app/jobs/${job.id}`);
      },
      onError: (e) => message.error(errorMessage(e)),
    });

  if (!approved) {
    return (
      <Result
        status="info"
        title="The job board opens once you're approved"
        subTitle="Our team reviews every new inspector. You'll get a notification and an email as soon as you're approved."
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Job board"
        subtitle="Open inspection requests, oldest first. Accepting a job assigns it to you alone."
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => jobs.refetch()} loading={jobs.isFetching}>
            Refresh
          </Button>
        }
      />
      <Segmented
        style={{ marginBottom: 20 }}
        value={pkg}
        onChange={(v) => setPkg(v as PackageType | "ALL")}
        options={[
          { value: "ALL", label: "All packages" },
          { value: "BASIC", label: "Basic" },
          { value: "STANDARD", label: "Standard" },
          { value: "PREMIUM", label: "Premium" },
        ]}
      />
      {jobs.isLoading ? (
        <FullPageSpinner />
      ) : jobs.error ? (
        <ErrorState error={jobs.error} onRetry={jobs.refetch} />
      ) : visible.length === 0 ? (
        <EmptyState title="No open jobs right now" description="New requests appear here automatically." />
      ) : (
        <Row gutter={[16, 16]}>
          {visible.map((job) => (
            <Col xs={24} sm={12} xl={8} key={job.id}>
              <JobCard
                job={job}
                showClient
                actions={
                  <Popconfirm
                    title="Accept this job?"
                    description={`You'll be responsible for both visits. Fee: ${formatMoney(job.price)}.`}
                    okText="Accept"
                    onConfirm={() => onAccept(job.id)}
                  >
                    <Button type="primary" block loading={accept.isPending && accept.variables === job.id}>
                      Accept job
                    </Button>
                  </Popconfirm>
                }
              />
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
