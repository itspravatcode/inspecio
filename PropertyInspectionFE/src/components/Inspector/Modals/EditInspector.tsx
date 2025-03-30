import { useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useInspectors } from "../../../contexts/InspectorContext"; // Hypothetical inspector context
import { useLogin } from "../../../contexts/LoginContext";
import FlexContainer from "../../helpercomponents/commonhelper/FlexContainer";
import { useDarkModeStore } from "../../../store/darkModeStore";
import { Inspector } from "../../../types/inspector"; // Hypothetical Inspector type
import { Form, Input, Button } from "antd";
import Loader from "../../helpercomponents/loadingHelper/Loader";

const EditInspector = () => {
  const { inspectorID } = useParams();
  const navigate = useNavigate();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const { inspectors } = useInspectors();
  const { editUser, editUserIsLoading, editUserError } = useLogin();

  const inspectorId = Number(inspectorID);

  // Find the specific inspector.
  const inspectorData: Inspector | undefined = inspectors?.find(
    (i: Inspector) => i.id === inspectorId
  );

  // Create an Ant Design form instance.
  const [form] = Form.useForm();

  // Populate the form with inspector data when available.
  useEffect(() => {
    if (inspectorData) {
      form.setFieldsValue({
        name: inspectorData.name,
        email: inspectorData.email,
        phone: inspectorData.phone,
        address: inspectorData.address,
        photo: inspectorData.photo,
      });
    }
  }, [inspectorData, form]);

  const onFinish = (values: any) => {
    // Update the inspector details. Here, we assume the role is "inspector".
    editUser({ id: inspectorId, role: "inspector", ...values });
    // Navigate back to the inspector's profile page after submission.
    navigate(`/inspector/${inspectorId}`);
  };

  if (!inspectorData) {
    return <div><Loader/></div>;
  }

  // Helper function to extract error messages.
  const getErrorMessage = (error: unknown): string => {
    if (typeof error === "string") return error;
    if (error instanceof Error) return error.message;
    return "Error updating profile.";
  };

  return (
    <FlexContainer
      width="100%"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      style={{
        background: isDarkMode ? "#1f1f1f" : "#fff",
        padding: "20px",
      }}
    >
      <h2>Edit Inspector Profile</h2>
      <Form form={form} onFinish={onFinish} layout="vertical" style={{ width: "300px" }}>
        <Form.Item
          label="Name"
          name="name"
          rules={[{ required: true, message: "Please input your name!" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Please input your email!" },
            { type: "email", message: "Please enter a valid email!" },
          ]}
        >
          <Input type="email" />
        </Form.Item>
        <Form.Item
          label="Phone"
          name="phone"
          rules={[{ required: true, message: "Please input your phone!" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Address"
          name="address"
          rules={[{ required: true, message: "Please input your address!" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Photo" name="photo">
          <Input />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={editUserIsLoading}>
            {editUserIsLoading ? "Saving..." : "Save Changes"}
          </Button>
        </Form.Item>
        {Boolean(editUserError) && (
          <p style={{ color: "red" }}>{getErrorMessage(editUserError)}</p>
        )}
      </Form>
    </FlexContainer>
  );
};

export default EditInspector;
