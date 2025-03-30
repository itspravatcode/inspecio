import { useNavigate, useParams } from "react-router";
import { useForm, Controller } from "react-hook-form";
import { Form, Input, Radio, Button, message } from "antd";
import { useInspection } from "../../../contexts/InspectionContext";
import { AxiosError } from "axios";

// Define your form data type including a file field (adjust your types accordingly)
export interface AddInspectionItemFormData {
  inspectionId: number;
  checkType: string;
  itemName: string;
  condition: string;
  description: string;
  remark: string;
  photo: File;
}

const AddInspectionItem = () => {
  const { inspectionID, check = "" } = useParams<{ inspectionID: string; check?: string }>();
  const inspectionIDNum = Number(inspectionID);
  const { addInspectionItem, mutationIsLoading } = useInspection();
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<AddInspectionItemFormData>();
  const navigate = useNavigate();

  const onSubmit = async (data: AddInspectionItemFormData) => {
    // Build FormData to handle file upload
    const formData = new FormData();
    formData.append("inspectionId", data.inspectionId.toString());
    formData.append("checkType", data.checkType);
    formData.append("itemName", data.itemName);
    formData.append("condition", data.condition);
    formData.append("description", data.description);
    formData.append("remark", data.remark);
    formData.append("photo", data.photo);

    try {
      await addInspectionItem.mutateAsync(formData as unknown as AddInspectionItemFormData);
      message.success("Item added successfully!");
      navigate(-1);
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      message.error(axiosError.response?.data.message || axiosError.message);
    }
  };

  return (
    <div>
      <h2>Add Inspection Item</h2>
      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
        {/* Hidden Inspection ID */}
        <Form.Item hidden>
          <Controller
            name="inspectionId"
            control={control}
            defaultValue={inspectionIDNum}
            render={({ field }) => <Input {...field} />}
          />
        </Form.Item>

        {/* Hidden Check Type */}
        <Form.Item hidden>
          <Controller
            name="checkType"
            control={control}
            defaultValue={check}
            render={({ field }) => <Input {...field} />}
          />
        </Form.Item>

        {/* Item Name */}
        <Form.Item label="Item Name" validateStatus={errors.itemName ? "error" : ""} help={errors.itemName?.message}>
          <Controller
            name="itemName"
            control={control}
            rules={{ required: "Item Name is required" }}
            render={({ field }) => <Input {...field} />}
          />
        </Form.Item>

        {/* Condition */}
        <Form.Item label="Condition" validateStatus={errors.condition ? "error" : ""} help={errors.condition?.message}>
          <Controller
            name="condition"
            control={control}
            rules={{ required: "Condition is required" }}
            render={({ field }) => (
              <Radio.Group {...field}>
                <Radio value="Good">Good</Radio>
                <Radio value="Fair">Fair</Radio>
                <Radio value="Poor">Poor</Radio>
              </Radio.Group>
            )}
          />
        </Form.Item>

        {/* Description */}
        <Form.Item label="Description" validateStatus={errors.description ? "error" : ""} help={errors.description?.message}>
          <Controller
            name="description"
            control={control}
            rules={{ required: "Description is required" }}
            render={({ field }) => <Input.TextArea {...field} />}
          />
        </Form.Item>

        {/* Remark */}
        <Form.Item label="Remark" validateStatus={errors.remark ? "error" : ""} help={errors.remark?.message}>
          <Controller
            name="remark"
            control={control}
            rules={{ required: "Remark is required" }}
            render={({ field }) => <Input.TextArea {...field} />}
          />
        </Form.Item>

        {/* Photo Upload */}
        <Form.Item label="Photo" validateStatus={errors.photo ? "error" : ""} help={errors.photo?.message}>
          <Controller
            name="photo"
            control={control}
            rules={{ required: "Photo is required" }}
            render={({ field }) => (
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    field.onChange(e.target.files[0]);
                  }
                }}
              />
            )}
          />
        </Form.Item>

        {/* Submit Button */}
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={mutationIsLoading}>
            Submit
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default AddInspectionItem;
