import { useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useClients } from "../../../contexts/ClientContext";
import { useLogin } from "../../../contexts/LoginContext";
import FlexContainer from "../../helpercomponents/commonhelper/FlexContainer";
import { useDarkModeStore } from "../../../store/darkModeStore";
import { Client } from "../../../types/client";
import { Form, Input, Button } from "antd";
import Loader from "../../helpercomponents/loadingHelper/Loader";

const EditClientProfile = () => {
  const { clientID } = useParams();
  const navigate = useNavigate();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const { clients } = useClients();
  const { editUser, editUserIsLoading, editUserError } = useLogin();

  const clientId = Number(clientID);

  // Find the specific client.
  const clientData: Client | undefined = clients?.find(
    (c: Client) => c.id === clientId
  );

  // Create an Ant Design form instance.
  const [form] = Form.useForm();

  // When clientData is loaded, update the form values.
  useEffect(() => {
    if (clientData) {
      form.setFieldsValue({
        name: clientData.name,
        email: clientData.email,
        phone: clientData.phone,
        address: clientData.address,
        photo: clientData.photo,
      });
    }
  }, [clientData, form]);

  const onFinish = (values: any) => {
    // Call editUser mutation. Assuming the role is "client".
    editUser({ id: clientId, role: "client", ...values });
    // After submitting, navigate back to the client profile page.
    navigate(`/client/${clientId}`);
  };

  if (!clientData) {
    return <div><Loader/></div>;
  }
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
      <h2>Edit Client Profile</h2>
      <Form
        form={form}
        onFinish={onFinish}
        layout="vertical"
        style={{ width: "300px" }}
      >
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

export default EditClientProfile;
