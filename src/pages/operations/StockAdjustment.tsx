import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, Form, Input, InputNumber, Select, Button, Space, message, Typography } from 'antd';
import { SaveOutlined, UndoOutlined } from '@ant-design/icons';
import { inventoryAPI, StockOutRequest, Warehouse } from '@/api/inventory';
import { masterDataAPI, Drug } from '@/api/masterData';
import './StockAdjustment.css';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export const StockAdjustment = () => {
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    // Fetch products/drugs for dropdown
    const { data: drugs = [] } = useQuery({
        queryKey: ['drugs'],
        queryFn: masterDataAPI.getDrugs,
    });

    // Fetch warehouses for dropdown
    const { data: warehouses = [] } = useQuery({
        queryKey: ['warehouses'],
        queryFn: inventoryAPI.getWarehouses,
    });

    const stockOutMutation = useMutation({
        mutationFn: inventoryAPI.stockOut,
        onSuccess: () => {
            message.success('Stock adjusted successfully');
            form.resetFields();
            queryClient.invalidateQueries({ queryKey: ['stocks'] });
            queryClient.invalidateQueries({ queryKey: ['batches'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || 'Failed to adjust stock');
        },
    });

    const handleSubmit = (values: any) => {
        const request: StockOutRequest = {
            productId: values.productId,
            warehouseId: values.warehouseId,
            quantity: values.quantity,
            batchNumber: values.batchNumber,
            reason: values.reason,
        };

        stockOutMutation.mutate(request);
    };

    const handleReset = () => {
        form.resetFields();
    };

    return (
        <div className="stock-adjustment-container">
            <div className="stock-adjustment-header">
                <Title level={2}>Stock Adjustment</Title>
                <p>Remove stock for damage, expiry, theft, or manual adjustments</p>
            </div>

            <Card className="adjustment-card">
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    autoComplete="off"
                >
                    <Form.Item
                        name="productId"
                        label="Product"
                        rules={[{ required: true, message: 'Please select a product' }]}
                    >
                        <Select
                            showSearch
                            placeholder="Select product"
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                                (option?.children as string).toLowerCase().includes(input.toLowerCase())
                            }
                        >
                            {drugs.map((drug: Drug) => (
                                <Option key={drug.id} value={drug.id}>
                                    {drug.name} ({drug.genericName})
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="warehouseId"
                        label="Warehouse"
                        rules={[{ required: true, message: 'Please select a warehouse' }]}
                    >
                        <Select placeholder="Select warehouse">
                            {warehouses.map((wh: Warehouse) => (
                                <Option key={wh.id} value={wh.id}>
                                    {wh.warehouseName}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="quantity"
                        label="Quantity to Remove"
                        rules={[
                            { required: true, message: 'Please enter quantity' },
                            { type: 'number', min: 1, message: 'Quantity must be at least 1' }
                        ]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            placeholder="Enter quantity"
                            min={1}
                        />
                    </Form.Item>

                    <Form.Item
                        name="reason"
                        label="Reason"
                        rules={[{ required: true, message: 'Please select a reason' }]}
                    >
                        <Select placeholder="Select reason for adjustment">
                            <Option value="EXPIRED">Expired Product</Option>
                            <Option value="DAMAGED">Damaged/Broken</Option>
                            <Option value="THEFT">Theft/Loss</Option>
                            <Option value="RETURNED">Customer Return</Option>
                            <Option value="ADJUSTMENT">Stock Adjustment</Option>
                            <Option value="WASTAGE">Wastage</Option>
                            <Option value="OTHER">Other</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="batchNumber"
                        label="Batch Number (Optional)"
                        extra="Leave empty to use FIFO (First Expiry First Out) method"
                    >
                        <Input placeholder="Enter specific batch number" />
                    </Form.Item>

                    <Form.Item
                        name="remarks"
                        label="Remarks (Optional)"
                    >
                        <TextArea
                            rows={3}
                            placeholder="Additional notes or comments"
                            maxLength={500}
                            showCount
                        />
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<SaveOutlined />}
                                loading={stockOutMutation.isPending}
                            >
                                Submit Adjustment
                            </Button>
                            <Button icon={<UndoOutlined />} onClick={handleReset}>
                                Reset
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};
