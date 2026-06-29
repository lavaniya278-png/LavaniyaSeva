import React, { useState, useEffect } from "react";
import { 
  Upload, 
  Form, 
  Input, 
  Button, 
  Select, 
  Card, 
  Steps, 
  message,
  Alert,
  Spin
} from "antd";
import { 
  UploadOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined,
  CloseCircleOutlined 
} from "@ant-design/icons";
import { 
  FileText, 
  Building2, 
  CreditCard, 
  CheckCircle2,
  Clock,
  XCircle,
  Upload as UploadIcon
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

const { Option } = Select;

const HotelKYC = () => {
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [kycData, setKycData] = useState(null);
  const [fetchingKyc, setFetchingKyc] = useState(true);
  const { user, setUser } = useAuth();

  // File lists for each document
  const [aadhaarFrontList, setAadhaarFrontList] = useState([]);
  const [aadhaarBackList, setAadhaarBackList] = useState([]);
  const [panCardList, setPanCardList] = useState([]);
  const [selfieList, setSelfieList] = useState([]);
  const [addressProofList, setAddressProofList] = useState([]);
  const [gstCertList, setGstCertList] = useState([]);

  useEffect(() => {
    fetchKycStatus();
  }, []);

  const fetchKycStatus = async () => {
    try {
      setFetchingKyc(true);
      const res = await api.get("/auth/profile");
      setKycData(res.data.user.kyc);
      
      if (res.data.user.kyc?.status) {
        // Pre-fill form if KYC exists
        form.setFieldsValue({
          accountHolderName: res.data.user.kyc.bank?.accountHolderName,
          accountNumber: res.data.user.kyc.bank?.accountNumber,
          ifsc: res.data.user.kyc.bank?.ifsc,
          bankName: res.data.user.kyc.bank?.bankName,
          upiId: res.data.user.kyc.bank?.upiId,
          gstNumber: res.data.user.kyc.gstNumber,
          proofType: res.data.user.kyc.proofType,
        });
      }
    } catch (error) {
      console.error("Error fetching KYC:", error);
    } finally {
      setFetchingKyc(false);
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      // Convert all uploaded files to base64
      const identity = {
        aadhaarFront: aadhaarFrontList[0] ? await convertToBase64(aadhaarFrontList[0].originFileObj) : "",
        aadhaarBack: aadhaarBackList[0] ? await convertToBase64(aadhaarBackList[0].originFileObj) : "",
        panCard: panCardList[0] ? await convertToBase64(panCardList[0].originFileObj) : "",
        selfie: selfieList[0] ? await convertToBase64(selfieList[0].originFileObj) : "",
        addressProof: addressProofList[0] ? await convertToBase64(addressProofList[0].originFileObj) : "",
      };

      const gstCertificate = gstCertList[0] ? await convertToBase64(gstCertList[0].originFileObj) : "";

      const payload = {
        kyc: {
          identity,
          bank: {
            accountHolderName: values.accountHolderName,
            accountNumber: values.accountNumber,
            ifsc: values.ifsc,
            bankName: values.bankName,
            upiId: values.upiId,
          },
          gstNumber: values.gstNumber,
          gstCertificate,
          proofType: values.proofType,
          status: "pending",
          submittedAt: new Date(),
        },
      };

      const res = await api.put("/auth/profile", payload);
      setUser(res.data.user);
      message.success("KYC submitted successfully! Our team will review it shortly.");
      fetchKycStatus();
    } catch (error) {
      console.error("KYC Submit Error:", error);
      message.error(error.response?.data?.message || "Failed to submit KYC");
    } finally {
      setLoading(false);
    }
  };

  const uploadProps = {
    beforeUpload: () => false,
    maxCount: 1,
    accept: "image/*",
  };

  const getStatusConfig = () => {
    const status = kycData?.status || "none";
    const configs = {
      none: {
        icon: <FileText className="w-12 h-12 text-gray-400" />,
        title: "Complete Your KYC",
        description: "Submit your documents to start managing hotels",
        color: "border-gray-300 bg-gray-50",
        showForm: true
      },
      pending: {
        icon: <Clock className="w-12 h-12 text-yellow-500" />,
        title: "KYC Under Review",
        description: "Your documents are being verified. This usually takes 24-48 hours.",
        color: "border-yellow-300 bg-yellow-50",
        showForm: false
      },
      approved: {
        icon: <CheckCircle2 className="w-12 h-12 text-green-500" />,
        title: "KYC Verified ✓",
        description: "Your account is verified. You can now manage your hotels.",
        color: "border-green-300 bg-green-50",
        showForm: false
      },
      rejected: {
        icon: <XCircle className="w-12 h-12 text-red-500" />,
        title: "KYC Rejected",
        description: kycData?.adminNote || "Please resubmit your documents with correct information.",
        color: "border-red-300 bg-red-50",
        showForm: true
      }
    };
    return configs[status];
  };

  if (fetchingKyc) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spin size="large" />
      </div>
    );
  }

  const statusConfig = getStatusConfig();

  return (
    <div className="max-w-5xl mx-auto">
      {/* Status Card */}
      <Card className={`mb-6 border-2 ${statusConfig.color}`}>
        <div className="flex items-start gap-4">
          {statusConfig.icon}
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">{statusConfig.title}</h2>
            <p className="text-gray-600">{statusConfig.description}</p>
            
            {kycData?.submittedAt && (
              <p className="text-sm text-gray-500 mt-2">
                Submitted on: {new Date(kycData.submittedAt).toLocaleDateString()}
              </p>
            )}
            
            {kycData?.verifiedAt && (
              <p className="text-sm text-gray-500 mt-2">
                Verified on: {new Date(kycData.verifiedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Show form only if status allows */}
      {statusConfig.showForm && (
        <Card>
          <Steps
            current={currentStep}
            items={[
              { title: "Identity Proof", icon: <FileText /> },
              { title: "Bank Details", icon: <CreditCard /> },
              { title: "Business Proof", icon: <Building2 /> },
            ]}
            className="mb-8"
          />

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            {/* Step 0: Identity Documents */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <Alert
                  message="Upload Clear Images"
                  description="Please ensure all documents are clearly visible and readable. Supported formats: JPG, PNG"
                  type="info"
                  showIcon
                  className="mb-4"
                />

                <Form.Item
                  label="Aadhaar Card (Front)"
                  required
                  tooltip="Upload front side of your Aadhaar card"
                >
                  <Upload
                    {...uploadProps}
                    fileList={aadhaarFrontList}
                    onChange={({ fileList }) => setAadhaarFrontList(fileList)}
                    listType="picture-card"
                  >
                    {aadhaarFrontList.length === 0 && (
                      <div>
                        <UploadIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <div>Upload Front</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>

                <Form.Item
                  label="Aadhaar Card (Back)"
                  required
                >
                  <Upload
                    {...uploadProps}
                    fileList={aadhaarBackList}
                    onChange={({ fileList }) => setAadhaarBackList(fileList)}
                    listType="picture-card"
                  >
                    {aadhaarBackList.length === 0 && (
                      <div>
                        <UploadIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <div>Upload Back</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>

                <Form.Item
                  label="PAN Card"
                  required
                >
                  <Upload
                    {...uploadProps}
                    fileList={panCardList}
                    onChange={({ fileList }) => setPanCardList(fileList)}
                    listType="picture-card"
                  >
                    {panCardList.length === 0 && (
                      <div>
                        <UploadIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <div>Upload PAN</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>

                <Form.Item
                  label="Selfie with ID"
                  required
                  tooltip="Upload a clear selfie holding your Aadhaar or PAN card"
                >
                  <Upload
                    {...uploadProps}
                    fileList={selfieList}
                    onChange={({ fileList }) => setSelfieList(fileList)}
                    listType="picture-card"
                  >
                    {selfieList.length === 0 && (
                      <div>
                        <UploadIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <div>Upload Selfie</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>

                <Form.Item
                  label="Address Proof"
                  required
                  tooltip="Utility bill, rent agreement, or any valid address proof"
                >
                  <Upload
                    {...uploadProps}
                    fileList={addressProofList}
                    onChange={({ fileList }) => setAddressProofList(fileList)}
                    listType="picture-card"
                  >
                    {addressProofList.length === 0 && (
                      <div>
                        <UploadIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <div>Upload Proof</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>

                <Button
                  type="primary"
                  size="large"
                  onClick={() => {
                    if (aadhaarFrontList.length && aadhaarBackList.length && 
                        panCardList.length && selfieList.length && addressProofList.length) {
                      setCurrentStep(1);
                    } else {
                      message.warning("Please upload all required documents");
                    }
                  }}
                  className="w-full"
                >
                  Next: Bank Details →
                </Button>
              </div>
            )}

            {/* Step 1: Bank Details */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <Form.Item
                  name="accountHolderName"
                  label="Account Holder Name"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <Input size="large" placeholder="As per bank account" />
                </Form.Item>

                <Form.Item
                  name="accountNumber"
                  label="Account Number"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <Input size="large" placeholder="Enter account number" />
                </Form.Item>

                <Form.Item
                  name="ifsc"
                  label="IFSC Code"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <Input size="large" placeholder="e.g., SBIN0001234" />
                </Form.Item>

                <Form.Item
                  name="bankName"
                  label="Bank Name"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <Input size="large" placeholder="e.g., State Bank of India" />
                </Form.Item>

                <Form.Item
                  name="upiId"
                  label="UPI ID (Optional)"
                >
                  <Input size="large" placeholder="yourname@paytm" />
                </Form.Item>

                <div className="flex gap-4">
                  <Button size="large" onClick={() => setCurrentStep(0)}>
                    ← Previous
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => setCurrentStep(2)}
                    className="flex-1"
                  >
                    Next: Business Proof →
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Business Proof */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <Form.Item
                  name="proofType"
                  label="Business Proof Type"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <Select size="large" placeholder="Select proof type">
                    <Option value="GST">GST Certificate</Option>
                    <Option value="PropertyPaper">Property Papers</Option>
                    <Option value="RentAgreement">Rent Agreement</Option>
                    <Option value="ElectricityBill">Electricity Bill</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="gstNumber"
                  label="GST Number (Optional)"
                  tooltip="15-digit GST number if you have one"
                >
                  <Input size="large" placeholder="22AAAAA0000A1Z5" maxLength={15} />
                </Form.Item>

                <Form.Item label="Upload Business Proof">
                  <Upload
                    {...uploadProps}
                    fileList={gstCertList}
                    onChange={({ fileList }) => setGstCertList(fileList)}
                    listType="picture-card"
                  >
                    {gstCertList.length === 0 && (
                      <div>
                        <UploadIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <div>Upload Document</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>

                <div className="flex gap-4">
                  <Button size="large" onClick={() => setCurrentStep(1)}>
                    ← Previous
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    htmlType="submit"
                    loading={loading}
                    className="flex-1"
                  >
                    Submit KYC for Verification
                  </Button>
                </div>
              </div>
            )}
          </Form>
        </Card>
      )}
    </div>
  );
};

export default HotelKYC;