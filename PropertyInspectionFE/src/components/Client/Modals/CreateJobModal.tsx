import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useParams, useNavigate } from "react-router";
import { useCreateJob } from "../../../contexts/CreateJobContext";
import { useDarkModeStore } from "../../../store/darkModeStore";

import { CreateJobInputType } from "../../../types/Job";
import { Form, Input, Button, Select, Modal, Row, Col, Spin } from "antd";
import FlexContainer from "../../helpercomponents/commonhelper/FlexContainer";

const { Option } = Select;

interface FormInput extends CreateJobInputType {
  placesToBeCheckedInput?: string;
  jobImagesInput: string; // Comma-separated URLs
  amount: number;
  paymentMethod: string;
  
}

const CreateJobModal = () => {
  const { clientID } = useParams();
  const navigate = useNavigate();
  const { createJob, status, error } = useCreateJob();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const typeOfChecks = [
    {
      id: 1,
      name: "Basic Inspection",
      description:
        "Our Basic package covers the essential elements of your property.",
      price: 500,
    },
    {
      id: 2,
      name: "Standard Inspection",
      description: "A comprehensive review of critical infrastructures.",
      price: 2500,
    },
    {
      id: 3,
      name: "Premium Inspection",
      description: "Tailored inspection with customizable options.",
      price: 6000,
    },
  ];



  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormInput>({
    defaultValues: {
      clientId: clientID ? parseInt(clientID, 10) : 0,
      typeOfCheck: "",
      placesToBeChecked: [],
      jobLocation: {
        gps: "",
        address: "",
      },
      jobImagesInput: "",
      amount: 0,
      paymentMethod: "upi",
    },
  });

  const [paymentVerified, setPaymentVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // Watch selected type and places input for dynamic pricing
  const selectedType = watch("typeOfCheck");
  const placesInput = watch("placesToBeCheckedInput") || "";

  // Whenever the type or places input changes, reset payment verification.
  useEffect(() => {
    setPaymentVerified(false);
  }, [selectedType, placesInput]);

  useEffect(() => {
    if (selectedType) {
      // Find the type object from context that matches the selected type.
      // For simplicity, assume typeOfChecks.name includes the type string (e.g., "Basic Inspection" includes "basic").
      const typeInfo = typeOfChecks?.filter((t) =>
        t.name.toLowerCase().includes(selectedType.toLowerCase())
      )[0];
      console.log(typeInfo)
      if (typeInfo) {
        let computedPrice = typeInfo.price;
        if (selectedType.toLowerCase() === "premium") {
          // Count the number of places entered (if any)
          const placesCount = placesInput
            .split(",")
            .filter((place) => place.trim() !== "").length;
          computedPrice += placesCount * 5;
        }
        setValue("amount", computedPrice);
      }
    }
  }, [selectedType, placesInput, setValue, typeOfChecks]);

  // Mimic payment verification delay and check that the amount is valid (>0)
  const handleVerifyPayment = () => {
    setVerifying(true);
    setTimeout(() => {
      const currentAmount = watch("amount");
      if (currentAmount > 0) {
        setPaymentVerified(true);
      } else {
        Modal.error({
          title: "Invalid Amount",
          content: "The calculated amount is invalid. Please check your inputs.",
        });
        setPaymentVerified(false);
      }
      setVerifying(false);
    }, 2000);
  };

  const onSubmit = (data: FormInput) => {
    if (!paymentVerified) {
      Modal.error({
        title: "Payment not verified",
        content: "Please verify your payment before submitting the form.",
      });
      return;
    }

    let processedData: CreateJobInputType = {
      clientId: data.clientId,
      typeOfCheck: data.typeOfCheck,
      jobLocation: data.jobLocation,
      placesToBeChecked: [],
      jobImages: [],
      amount: data.amount,
      paymentMethod: data.paymentMethod,
    };

    // Process placesToBeChecked for premium inspections.
    if (data.typeOfCheck.toLowerCase() === "premium") {
      if (data.placesToBeCheckedInput) {
        processedData.placesToBeChecked = data.placesToBeCheckedInput
          .split(",")
          .map((place) => place.trim())
          .filter((place) => place !== "");
      }
    } else {
      processedData.placesToBeChecked = [];
    }

    // Process jobImagesInput: convert comma-separated string to array.
    if (data.jobImagesInput) {
      processedData.jobImages = data.jobImagesInput
        .split(",")
        .map((url) => url.trim())
        .filter((url) => url !== "");
    }

    createJob(processedData);
    setModalVisible(true);
  };

  const handleModalOk = () => {
    setModalVisible(false);
    // Navigate to a desired page (replace '/dashboard' with your destination)
    navigate(-1);
  };
  // Add this helper function near the top of your component
const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return String(error);
};


  return (
    <div className={`create-job-modal ${isDarkMode ? "dark" : ""}`}>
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
      >      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
      <Form.Item label="Client ID">
        <Controller
          name="clientId"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Input {...field} type="number" readOnly />
          )}
        />
      </Form.Item>
      <Form.Item label="Type of Check" required>
        <Controller
          name="typeOfCheck"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select placeholder="Select Type" {...field}>
              <Option value="basic">Basic</Option>
              <Option value="standard">Standard</Option>
              <Option value="premium">Premium</Option>
            </Select>
          )}
        />
        {errors.typeOfCheck && <span>This field is required.</span>}
      </Form.Item>
      {selectedType?.toLowerCase() === "premium" && (
        <Form.Item label="Places to be Checked (comma separated)" required>
          <Controller
            name="placesToBeCheckedInput"
            control={control}
            rules={{ required: true }}
            render={({ field }) => <Input {...field} />}
          />
          {errors.placesToBeCheckedInput && (
            <span>This field is required for premium checks.</span>
          )}
        </Form.Item>
      )}
      <Form.Item label="Job Location GPS" required>
        <Controller
          name="jobLocation.gps"
          control={control}
          rules={{ required: true }}
          render={({ field }) => <Input {...field} />}
        />
        {errors.jobLocation?.gps && <span>GPS is required.</span>}
      </Form.Item>
      <Form.Item label="Job Location Address" required>
        <Controller
          name="jobLocation.address"
          control={control}
          rules={{ required: true }}
          render={({ field }) => <Input {...field} />}
        />
        {errors.jobLocation?.address && <span>Address is required.</span>}
      </Form.Item>
      <Form.Item label="Job Images (comma separated URLs)" required>
        <Controller
          name="jobImagesInput"
          control={control}
          rules={{ required: true }}
          render={({ field }) => <Input {...field} />}
        />
        {errors.jobImagesInput && (
          <span>This field is required for job images.</span>
        )}
      </Form.Item>
      <Form.Item label="Amount" required>
        <Row gutter={8}>
          <Col span={16}>
            <Controller
              name="amount"
              control={control}
              rules={{ required: true, min: 0.01 }}
              render={({ field }) => (
                <Input {...field} type="number" step="0.01" readOnly />
              )}
            />
            {errors.amount && (
              <span>Amount is required and must be greater than 0.</span>
            )}
          </Col>
          <Col span={8}>
            <Button
              onClick={handleVerifyPayment}
              disabled={paymentVerified || verifying}
            >
              {verifying ? (
                <Spin size="small" />
              ) : paymentVerified ? (
                "Verified"
              ) : (
                "Verify Payment"
              )}
            </Button>
          </Col>
        </Row>
      </Form.Item>
      <Form.Item label="Payment Method" required>
        <Controller
          name="paymentMethod"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select {...field}>
              <Option value="upi">UPI</Option>
              <Option value="card">Card</Option>
              <Option value="netbanking">Net Banking</Option>
            </Select>
          )}
        />
        {errors.paymentMethod && <span>This field is required.</span>}
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" disabled={!paymentVerified}>
          Create Job
        </Button>
        {status === "loading" && (
          <span style={{ marginLeft: "10px" }}>Processing...</span>
        )}
     {error && (
<span style={{ color: "red" }}>
  Error: {getErrorMessage(error)}
</span>
)}

      </Form.Item>
    </Form>
    <Modal
      title="Job Created"
      visible={modalVisible}
      onOk={handleModalOk}
      okText="Go back"
    >
      <p>Your job has been created successfully!</p>
    </Modal></FlexContainer>

    </div>
  );
};

export default CreateJobModal;
