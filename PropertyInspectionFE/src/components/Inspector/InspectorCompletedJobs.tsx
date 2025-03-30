
import { Link, useParams } from 'react-router';
import { useJobs } from '../../contexts/JobsContext';
import { useDarkModeStore } from '../../store/darkModeStore';
import { Job } from '../../types/Job';
import { Inspector } from '../../types/inspector';
import { useInspectors } from '../../contexts/InspectorContext';
import FlexContainer from '../helpercomponents/commonhelper/FlexContainer';
import { Card } from 'antd';
import Loader from '../helpercomponents/loadingHelper/Loader';

const InspectorCompletedJobs = () => {


  const { inspectorID } = useParams();

  const { jobs } = useJobs(); // assuming jobRequests includes a clientId field
  const ID = Number(inspectorID);
 const { inspectors,isLoading } = useInspectors();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);

  // Filter for the specific client by ID.
  const filteredInspector: Inspector[] =
    inspectors?.filter((i: Inspector) => i.id === ID) ?? [];

  if (isLoading) return <div> <Loader/></div>;
  if (filteredInspector.length === 0) return <div>Client not found.</div>;

  const inspector = filteredInspector[0];

  // Filter jobs for the client by matching the client id.
  const filteredJobs = jobs?.filter((job:Job) => job.inspectorId === inspector.id) ?? [];
  console.log("filtered job is ", filteredJobs);

  // Filter incomplete jobs (status not 'completed').
  const completedJobs = filteredJobs.filter((job:Job) => job.status == "completed");
  console.log("completed", completedJobs);

  return (
    <div>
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
      {completedJobs.length > 0 ? (
        completedJobs.map((job:Job) => (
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
                href={`${job.jobLocation.gps}`}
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
              <Link to={`/inspector/${inspector.id}/job/${job.id}`}>details</Link>
            </div>
          </Card>
        ))
      ) : (
        <div>No incomplete jobs found.</div>
      )}
    </FlexContainer>
  </div>
  )
}

export default InspectorCompletedJobs
