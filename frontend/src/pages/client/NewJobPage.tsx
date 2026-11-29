import { CheckCircleFilled, InboxOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Flex,
  Form,
  Input,
  Radio,
  Row,
  Select,
  Steps,
  Tag,
  Typography,
  Upload,
  theme,
  type UploadFile,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useState } from "react";
import { useNavigate } from "react-router";
import { jobApi } from "../../api/endpoints";
import { usePricing } from "../../api/hooks";
import { errorMessage } from "../../api/http";
import type { CreateJobRequest, PackageInfo, PackageType, PaymentMethod } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { ErrorState, FullPageSpinner } from "../../components/Feedback";
import { PageHeader } from "../../components/PageHeader";
import { formatMoney } from "../../lib/format";
import { paymentMethodLabel } from "../../lib/labels";

const MAX_PHOTOS = 12;
const MAX_PHOTO_MB = 8;

interface FormValues {
  packageType: PackageType;
  address: string;
  gpsLink?: string;
  notes?: string;
  places?: string[];
  preferredVisitAt?: Dayjs;
  paymentMethod: PaymentMethod;
}

const stepFields: (keyof FormValues)[][] = [["packageType"], ["address", "gpsLink", "notes", "places", "preferredVisitAt"], [], ["paymentMethod"]];

function PackagePicker({ value, onChange, packages }: { value?: PackageType; onChange?: (v: PackageType) => void; packages: PackageInfo[] }) {
  const { token } = theme.useToken();
  return (
    <Row gutter={[16, 16]}>
      {packages.map((p) => {
        const active = p.code === value;
        return (
          <Col xs={24} md={8} key={p.code}>
            <Card
              hoverable
              role="radio"
              aria-checked={active}
              tabIndex={0}
              onClick={() => onChange?.(p.code)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onChange?.(p.code)}
              style={{
                height: "100%",
                borderColor: active ? token.colorPrimary : undefined,
                borderWidth: active ? 2 : 1,
                background: active ? token.colorPrimaryBg : undefined,
              }}
            >
              <Flex justify="space-between" align="center">
                <Typography.Title level={5} style={{ margin: 0 }}>{p.name}</Typography.Title>
                {active && <CheckCircleFilled style={{ color: token.colorPrimary, fontSize: 18 }} />}
              </Flex>
              <div style={{ fontSize: 24, fontWeight: 700, margin: "8px 0" }}>
                {formatMoney(p.basePrice)}
                {p.customPlaces && (
                  <Typography.Text type="secondary" style={{ fontSize: 13, fontWeight: 400 }}>
                    {" "}+ {formatMoney(p.pricePerPlace)}/place
                  </Typography.Text>
                )}
              </div>
              <Typography.Paragraph type="secondary" style={{ marginBottom: 8 }}>{p.description}</Typography.Paragraph>
              {p.features.map((f) => (
                <div key={f} style={{ fontSize: 13, marginTop: 4 }}>
                  <CheckCircleFilled style={{ color: token.colorPrimary, marginRight: 6 }} />
                  {f}
                </div>
              ))}
            </Card>
          </Col>
        );
      })}
    </Row>
  );
}

export default function NewJobPage() {
  const { user } = useAuth();
  const pricing = usePricing();
  const [form] = Form.useForm<FormValues>();
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const { message, notification } = App.useApp();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const packageType = Form.useWatch("packageType", form);
  const places = Form.useWatch("places", form) ?? [];
  const selected = pricing.data?.find((p) => p.code === packageType);
  const total = selected ? selected.basePrice + (selected.customPlaces ? selected.pricePerPlace * places.length : 0) : 0;

  if (pricing.isLoading) return <FullPageSpinner />;
  if (pricing.error) return <ErrorState error={pricing.error} onRetry={pricing.refetch} />;

  const next = async () => {
    try {
      await form.validateFields(stepFields[step]);
      setStep((s) => s + 1);
    } catch {
      /* field errors are shown inline */
    }
  };

  const submit = async () => {
    await form.validateFields(stepFields[3]);
    const values = form.getFieldsValue(true) as FormValues;
    const body: CreateJobRequest = {
      packageType: values.packageType,
      address: values.address,
      gpsLink: values.gpsLink || undefined,
      notes: values.notes || undefined,
      places: selected?.customPlaces ? values.places ?? [] : [],
      preferredVisitAt: values.preferredVisitAt?.toISOString(),
      paymentMethod: values.paymentMethod,
    };
    setSubmitting(true);
    try {
      const job = await jobApi.create(body);
      const photos = files.map((f) => f.originFileObj).filter((f): f is NonNullable<typeof f> => !!f);
      if (photos.length) {
        try {
          await jobApi.uploadImages(job.id, photos);
        } catch (e) {
          notification.warning({
            message: "Job posted, but photos failed to upload",
            description: `${errorMessage(e)} You can add them from the job page.`,
          });
        }
      }
      await queryClient.invalidateQueries({ queryKey: ["jobs"] });
      message.success("Payment received. Your inspection request is live.");
      navigate(`/app/jobs/${job.id}`, { replace: true });
    } catch (e) {
      message.error(errorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  const values = form.getFieldsValue(true) as Partial<FormValues>;

  return (
    <>
      <PageHeader title="Book an inspection" subtitle="Takes about two minutes. You only pay once, for both visits." backTo="/app" />
      <Card>
        <Steps
          current={step}
          style={{ marginBottom: 32 }}
          items={[{ title: "Package" }, { title: "Property" }, { title: "Photos" }, { title: "Review & pay" }]}
        />
        <Form<FormValues>
          form={form}
          layout="vertical"
          requiredMark="optional"
          initialValues={{ packageType: "STANDARD", paymentMethod: "UPI", places: [] }}
        >
          <div hidden={step !== 0}>
            <Form.Item name="packageType" rules={[{ required: true, message: "Choose a package" }]}>
              <PackagePicker packages={pricing.data ?? []} />
            </Form.Item>
          </div>

          <div hidden={step !== 1} style={{ maxWidth: 720 }}>
            <Form.Item name="address" label="Property address" rules={[{ required: true, whitespace: true, max: 500 }]}>
              <Input.TextArea autoSize={{ minRows: 2, maxRows: 4 }} placeholder="Flat, building, street, area, city" />
            </Form.Item>
            <Form.Item
              name="gpsLink"
              label="Map link"
              tooltip="A Google Maps or similar link helps the inspector find the property."
              rules={[{ type: "url", message: "Enter a full link starting with https://" }]}
            >
              <Input placeholder="https://maps.google.com/?q=..." />
            </Form.Item>
            {selected?.customPlaces && (
              <Form.Item
                name="places"
                label="Places to inspect"
                extra={`Type a place and press Enter. ${formatMoney(selected.pricePerPlace)} per place.`}
                rules={[{ required: true, type: "array", min: 1, message: "Add at least one place" }, { type: "array", max: 30 }]}
              >
                <Select mode="tags" tokenSeparators={[","]} open={false} placeholder="e.g. Master bathroom, Balcony, Garden" />
              </Form.Item>
            )}
            <Form.Item
              name="preferredVisitAt"
              label="Preferred move-in visit"
              extra="Optional. The inspector who accepts the job can confirm it or suggest another time."
            >
              <DatePicker
                showTime={{ format: "h:mm A", minuteStep: 15, defaultOpenValue: dayjs().hour(10).minute(0).second(0) }}
                format="ddd D MMM YYYY, h:mm A"
                style={{ width: "100%", maxWidth: 320 }}
                disabledDate={(d) => d.isBefore(dayjs(), "day")}
              />
            </Form.Item>
            <Form.Item name="notes" label="Notes for the inspector" rules={[{ max: 2000 }]}>
              <Input.TextArea autoSize={{ minRows: 3, maxRows: 6 }} placeholder="Access instructions, areas of concern, move-in date…" />
            </Form.Item>
          </div>

          <div hidden={step !== 2} style={{ maxWidth: 720 }}>
            <Typography.Paragraph type="secondary">
              Optional: add up to {MAX_PHOTOS} photos so inspectors know what to expect.
            </Typography.Paragraph>
            <Upload.Dragger
              multiple
              accept="image/jpeg,image/png,image/webp"
              listType="picture"
              fileList={files}
              beforeUpload={(file) => {
                if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
                  message.error(`${file.name} is larger than ${MAX_PHOTO_MB} MB`);
                  return Upload.LIST_IGNORE;
                }
                return false;
              }}
              onChange={({ fileList }) => setFiles(fileList.slice(0, MAX_PHOTOS))}
            >
              <p className="ant-upload-drag-icon"><InboxOutlined /></p>
              <p className="ant-upload-text">Click or drag photos here</p>
              <p className="ant-upload-hint">JPEG, PNG or WebP, up to {MAX_PHOTO_MB} MB each</p>
            </Upload.Dragger>
          </div>

          {step === 3 && (
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={14}>
                <Descriptions column={1} bordered size="middle" title="Summary">
                  <Descriptions.Item label="Package">{selected?.name}</Descriptions.Item>
                  <Descriptions.Item label="Address">{values.address}</Descriptions.Item>
                  {values.gpsLink && <Descriptions.Item label="Map link">{values.gpsLink}</Descriptions.Item>}
                  {selected?.customPlaces && (
                    <Descriptions.Item label="Places">
                      <Flex gap={4} wrap>{(values.places ?? []).map((p) => <Tag key={p}>{p}</Tag>)}</Flex>
                    </Descriptions.Item>
                  )}
                  <Descriptions.Item label="Preferred visit">
                    {values.preferredVisitAt ? values.preferredVisitAt.format("ddd D MMM YYYY, h:mm A") : "To be agreed"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Photos">{files.length || "None"}</Descriptions.Item>
                  {values.notes && <Descriptions.Item label="Notes">{values.notes}</Descriptions.Item>}
                </Descriptions>
              </Col>
              <Col xs={24} lg={10}>
                <Card title="Payment">
                  <Flex justify="space-between"><span>{selected?.name} package</span><span>{formatMoney(selected?.basePrice ?? 0)}</span></Flex>
                  {selected?.customPlaces && (
                    <Flex justify="space-between" style={{ marginTop: 8 }}>
                      <span>{places.length} place{places.length === 1 ? "" : "s"} × {formatMoney(selected.pricePerPlace)}</span>
                      <span>{formatMoney(selected.pricePerPlace * places.length)}</span>
                    </Flex>
                  )}
                  <Flex justify="space-between" style={{ marginTop: 16, fontSize: 18, fontWeight: 700 }}>
                    <span>Total</span><span>{formatMoney(total)}</span>
                  </Flex>
                  <Form.Item name="paymentMethod" label="Pay with" style={{ marginTop: 20, marginBottom: 12 }} rules={[{ required: true }]}>
                    <Radio.Group style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {(Object.keys(paymentMethodLabel) as PaymentMethod[]).map((m) => (
                        <Radio key={m} value={m}>{paymentMethodLabel[m]}</Radio>
                      ))}
                    </Radio.Group>
                  </Form.Item>
                  <Alert type="info" showIcon message="Payments are simulated in this environment. No money is charged." />
                </Card>
              </Col>
            </Row>
          )}
        </Form>

        <Flex justify="space-between" style={{ marginTop: 32 }}>
          <Button disabled={step === 0 || submitting} onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
          {step < 3 ? (
            <Button type="primary" onClick={next}>
              Continue
            </Button>
          ) : (
            <Button
              type="primary"
              size="large"
              loading={submitting}
              disabled={!user!.emailVerified}
              title={user!.emailVerified ? undefined : "Confirm your email address first"}
              onClick={submit}
            >
              Pay {formatMoney(total)} & post job
            </Button>
          )}
        </Flex>
      </Card>
    </>
  );
}
