import { CameraOutlined } from "@ant-design/icons";
import { Alert, App, Form, Input, Modal, Radio, Space, Upload, type UploadFile } from "antd";
import { useState } from "react";
import { useAddItem } from "../api/hooks";
import { errorMessage } from "../api/http";
import type { CheckType, Condition, InspectionItem } from "../api/types";
import { conditionMeta } from "../lib/labels";
import { ConditionTag } from "./Tags";

interface Props {
  open: boolean;
  onClose: () => void;
  jobId: number;
  checkType: CheckType;
  /** For a move-out reading: the move-in item being re-checked. */
  initialItem?: InspectionItem | null;
}

interface Values {
  itemName?: string;
  condition: Condition;
  description: string;
  remark?: string;
}

export function ItemFormModal({ open, onClose, jobId, checkType, initialItem }: Props) {
  const [form] = Form.useForm<Values>();
  const [photo, setPhoto] = useState<UploadFile[]>([]);
  const add = useAddItem(jobId);
  const { message } = App.useApp();
  const linked = checkType === "FINAL" && !!initialItem;

  const title = linked
    ? `Move-out reading: ${initialItem!.itemName}`
    : checkType === "FINAL"
      ? "New finding"
      : "Add item";

  const close = () => {
    form.resetFields();
    setPhoto([]);
    onClose();
  };

  const submit = async () => {
    let values: Values;
    try {
      values = await form.validateFields();
    } catch {
      return; // errors are shown inline on the fields
    }
    add.mutate(
      {
        item: {
          checkType,
          initialItemId: linked ? initialItem!.id : null,
          itemName: linked ? undefined : values.itemName,
          condition: values.condition,
          description: values.description,
          remark: values.remark,
        },
        photo: photo[0]?.originFileObj,
      },
      {
        onSuccess: () => {
          message.success(linked ? "Reading saved" : "Item added");
          close();
        },
        onError: (e) => message.error(errorMessage(e)),
      },
    );
  };

  return (
    <Modal
      open={open}
      title={title}
      okText="Save"
      onOk={submit}
      onCancel={close}
      confirmLoading={add.isPending}
      destroyOnHidden
      width={560}
    >
      {linked && (
        <Alert
          type="info"
          style={{ marginBottom: 16 }}
          message={
            <Space wrap>
              At move-in: <ConditionTag condition={initialItem!.condition} />
              <span>{initialItem!.description}</span>
            </Space>
          }
        />
      )}
      {checkType === "FINAL" && !linked && (
        <Alert type="warning" showIcon style={{ marginBottom: 16 }} message="Use this for issues that weren't recorded at move-in." />
      )}
      <Form form={form} layout="vertical" requiredMark="optional" preserve={false}>
        {!linked && (
          <Form.Item name="itemName" label="Item" rules={[{ required: true, whitespace: true, max: 200 }]}>
            <Input placeholder="e.g. Kitchen tap, Bedroom window, Living room walls" autoFocus />
          </Form.Item>
        )}
        <Form.Item name="condition" label="Condition" rules={[{ required: true, message: "Choose a condition" }]}>
          <Radio.Group optionType="button" buttonStyle="solid">
            {(Object.keys(conditionMeta) as Condition[]).map((c) => (
              <Radio.Button key={c} value={c}>{conditionMeta[c].label}</Radio.Button>
            ))}
          </Radio.Group>
        </Form.Item>
        <Form.Item name="description" label="Description" rules={[{ required: true, whitespace: true, max: 2000 }]}>
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} placeholder="What you observed" />
        </Form.Item>
        <Form.Item name="remark" label="Remark" rules={[{ max: 1000 }]}>
          <Input.TextArea autoSize={{ minRows: 1, maxRows: 4 }} placeholder="Recommendations or follow-ups" />
        </Form.Item>
        <Form.Item label="Photo">
          <Upload
            accept="image/*"
            listType="picture-card"
            maxCount={1}
            fileList={photo}
            beforeUpload={() => false}
            onChange={({ fileList }) => setPhoto(fileList)}
          >
            {photo.length === 0 && (
              <div>
                <CameraOutlined style={{ fontSize: 20 }} />
                <div style={{ marginTop: 6, fontSize: 12 }}>Add photo</div>
              </div>
            )}
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
}
