import { useEffect } from "react";
import { useLogin } from "../../contexts/LoginContext";
import { useNavigate } from "react-router";
import { Form, Input, Button, Select, message } from "antd";
import { LoginData } from "../../types/models";

const { Option } = Select;


const Login = () => {
  const { login, isLoading, error, isLoggedIn } = useLogin();
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  // Navigate to home page only after a successful login
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/');
    }
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (error) {
      messageApi.error("Login failed. Please check your credentials and try again.");
    }
  }, [error, messageApi]);

  const onFinish = (values:LoginData) => {
    // Pass the form values to the login function from the context
    login(values);
  };

  return (
    <div>
      {contextHolder}
      <Form
        name="loginForm"
        initialValues={{ role: "client" }}
        onFinish={onFinish}
        style={{ maxWidth: 300, margin: "0 auto", marginTop: "50px" }}
      >
        <Form.Item
          name="email"
          rules={[
            { type: "email", message: "The input is not a valid E-mail!" },
            { required: true, message: "Please input your email!" },
          ]}
        >
          <Input placeholder="Email" />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[{ required: true, message: "Please input your password!" }]}
        >
          <Input.Password placeholder="Password" />
        </Form.Item>

        <Form.Item
          name="role"
          rules={[{ required: true, message: "Please select your role!" }]}
        >
          <Select placeholder="Select a role">
            <Option value="client">Client</Option>
            <Option value="inspector">Inspector</Option>
          </Select>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={isLoading} block>
            Log in
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default Login;
 