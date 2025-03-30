import { useQueryClient, useMutation } from "@tanstack/react-query";
import { message, Card, Button } from "antd";
import { useParams, Link } from "react-router";
import { useInspectors } from "../../contexts/InspectorContext";
import { useJobs } from "../../contexts/JobsContext";
import { useDarkModeStore } from "../../store/darkModeStore";
import { Inspector } from "../../types/inspector";
import { Job,OptimisticContext } from "../../types/Job";
import Loader from "../helpercomponents/loadingHelper/Loader";
import FlexContainer from "../helpercomponents/commonhelper/FlexContainer";

const LiveJobs = () => {
  const { inspectorID } = useParams();
  const { inspectors = [] } = useInspectors(); // Always call hooks
  const { jobs = [] } = useJobs();
  const queryClient = useQueryClient();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);


  
  // Always call hooks like useMutation regardless of data presence
  const acceptJobMutation = useMutation<Job, Error, number, OptimisticContext>({
    mutationFn: async (jobId: number): Promise<Job> => {
      // Ensure inspector exists before calling mutation
      const filteredInspectors = inspectors.filter(
        (i: Inspector) => i.id === Number(inspectorID)
      );
      const inspector = filteredInspectors[0];
      if (!inspector) {
        return Promise.reject(new Error("Inspector not found"));
      }
      const response = await fetch(`/api/jobs/${jobId}/accept`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inspectorId: inspector.id }),
      });
      if (!response.ok) {
        let errorMessage = "Failed to accept job";
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (err) {}
        throw new Error(errorMessage);
      }
      return response.json();
    },
    onMutate: async (jobId: number) => {
      // Cancel any outgoing refetches for "jobs"
      await queryClient.cancelQueries({ queryKey: ["jobs"] });
    
      // Snapshot the previous jobs so we can rollback if needed
      const previousJobs = queryClient.getQueryData<Job[]>(["jobs"]);
    
      // Get the inspector to assign
      const filteredInspectors = inspectors.filter(
        (i: Inspector) => i.id === Number(inspectorID)
      );
      const inspector = filteredInspectors[0];
    
      // Optimistically update the "jobs" cache by updating the accepted job.
      // For example, we assume that the job status changes to "ongoing" upon acceptance.
      queryClient.setQueryData<Job[]>(["jobs"], (oldJobs) =>
        oldJobs?.map((job) =>
          job.id === jobId
            ? { ...job, inspectorId: inspector.id, status: "ongoing" }
            : job
        )
      );
    
      // Return context with the previous jobs so we can roll back on error.
      return { previousJobs };
    },
    onError: (error, _, context) => {
      // Roll back if mutation fails
      if (context?.previousJobs) {
        queryClient.setQueryData(["jobs"], context.previousJobs);
      }
      message.error("Error accepting job. Please try again.");
      console.error("Error accepting job:", error);
    },
    onSuccess: () => {
      message.success("Job accepted successfully!");
      queryClient.invalidateQueries<Job[]>({ queryKey: ["jobs"] });
    },
  });

  // Prepare data
  const notAcceptedJobs: Job[] = jobs.filter((j: Job) => j.inspectorId === null);
  const filteredInspectors: Inspector[] = inspectors.filter(
    (i: Inspector) => i.id === Number(inspectorID)
  );
  const inspector = filteredInspectors[0];



  // Conditional rendering inside the return block
  return (
    <div>
      {(!jobs || !inspectors || !inspector) ? (
        <Loader/>
      ) : (
        <FlexContainer
          width="100%"
          height="40%"
          flexDirection="row"
          justifyContent="space-around"
          alignItems="center"
          gap="16px"
          style={{
            background: isDarkMode ? "#1f1f1f" : "#fff",
            padding: "20px",
            flexWrap: "wrap",
          }}
        >
          {notAcceptedJobs.length > 0 ? (
            notAcceptedJobs.map((job) => (
              <Card key={job.id} style={{ width: "100%" }}>
                <div style={{ marginTop: "5px" }}>
                  <strong>Status:</strong> {job.status}
                </div>
                <div style={{ marginTop: "5px" }}>
                  <strong>Address:</strong> {job.jobLocation.address}
                </div>
                <div style={{ marginTop: "5px" }}>
                  <strong>GPS:</strong>{" "}
                  <a
                    href={job.jobLocation.gps}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {job.jobLocation.gps}
                  </a>
                </div>
                <div style={{ marginTop: "5px" }}>
                  <strong>Posted on:</strong> {job.postedDate}
                </div>
                <div style={{ marginTop: "5px" }}>
                  <Link to={`/inspector/${inspector.id}/job/${job.id}`}>
                    details
                  </Link>
                </div>
                <Button  onClick={() => acceptJobMutation.mutate(job.id)}>
                Accept</Button>
                  
              
              </Card>
            ))
          ) : (
            <div>No incomplete jobs found.</div>
          )}
        </FlexContainer>
      )}
    </div>
  );
};

export default LiveJobs;
