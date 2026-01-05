import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, Popconfirm, Typography, App, Tag, Checkbox, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { masterDataAPI, Product, ProductRequest, Company, Drug, Category, HsnCode } from '@/api/masterData';
import './Products.css';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export const Products = () => {
    const { message } = App.useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [form] = Form.useForm();
    const queryClient = useQueryClient();
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 20;

    // Fetch products with pagination
    const { data: productsData, isLoading } = useQuery({
        queryKey: ['products', currentPage, pageSize],
        queryFn: () => masterDataAPI.getProducts(currentPage, pageSize),
    });

    // Fetch companies for dropdown
    const { data: companies = [] } = useQuery({
        queryKey: ['companies'],
        queryFn: masterDataAPI.getCompanies,
    });

    // Fetch drugs for dropdown
    const { data: drugs = [] } = useQuery({
        queryKey: ['drugs'],
        queryFn: masterDataAPI.getDrugs,
    });

    // Fetch categories for dropdown
    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: masterDataAPI.getCategories,
    });

    // Fetch HSN codes for dropdown
    const { data: hsnCodes = [] } = useQuery({
        queryKey: ['hsnCodes'],
        queryFn: masterDataAPI.getHsnCodes,
    });

    const products = productsData?.content || [];

    const createMutation = useMutation({
        mutationFn: masterDataAPI.createProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            message.success('Product created successfully');
            handleCancel();
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || 'Failed to create product');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: ProductRequest }) =>
            masterDataAPI.updateProduct(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            message.success('Product updated successfully');
            handleCancel();
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || 'Failed to update product');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            message.success('Product deleted successfully');
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || 'Failed to delete product');
        },
    });

    const columns = [
        {
            title: 'Product Code',
            dataIndex: 'productCode',
            key: 'productCode',
            width: 120,
            render: (code: string) => <span style={{ fontWeight: 600 }}>{code}</span>
        },
        {
            title: 'Product Name',
            dataIndex: 'productName',
            key: 'productName',
            sorter: (a: Product, b: Product) => a.productName.localeCompare(b.productName)
        },
        {
            title: 'Company',
            dataIndex: 'companyName',
            key: 'companyName'
        },
        {
            title: 'Drug',
            dataIndex: 'drugName',
            key: 'drugName',
            render: (drugName: string) => drugName || '-'
        },
        {
            title: 'Pack Size',
            key: 'packaging',
            render: (_: any, record: Product) =>
                record.packSize ? `${record.packSize} ${record.unitOfMeasure || ''}`.trim() : '-'
        },
        {
            title: 'MRP',
            dataIndex: 'mrp',
            key: 'mrp',
            align: 'right' as const,
            render: (val: number) => `₹${val.toFixed(2)}`
        },
        {
            title: 'Purchase Rate',
            dataIndex: 'purchaseRate',
            key: 'purchaseRate',
            align: 'right' as const,
            render: (val: number) => val ? `₹${val.toFixed(2)}` : '-'
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 100,
            render: (isActive: boolean) => (
                <Tag color={isActive ? 'success' : 'default'}>
                    {isActive ? 'Active' : 'Inactive'}
                </Tag>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            fixed: 'right' as const,
            width: 150,
            render: (_: any, record: Product) => (
                <Space>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    >
                        Edit
                    </Button>
                    <Popconfirm
                        title="Delete product"
                        description="Are you sure to delete this product?"
                        onConfirm={() => deleteMutation.mutate(record.id)}
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>
                            Delete
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const handleEdit = (product: Product) => {
        setEditingProduct(product);

        // Map the product to form values
        // Note: We need to find the IDs from the loaded data
        const company = companies.find((c: Company) => c.companyName === product.companyName);
        const drug = drugs.find((d: Drug) => d.name === product.drugName);
        const category = categories.find((c: Category) => c.categoryName === product.categoryName);
        const hsn = hsnCodes.find((h: HsnCode) => h.hsnCode === product.hsnCode);

        form.setFieldsValue({
            productCode: product.productCode,
            productName: product.productName,
            companyId: company?.id,
            drugId: drug?.id,
            categoryId: category?.id,
            hsnCodeId: hsn?.id,
            packagingType: product.packagingType,
            packSize: product.packSize,
            unitOfMeasure: product.unitOfMeasure,
            mrp: product.mrp,
            purchaseRate: product.purchaseRate,
            sellingRate: product.sellingRate,
            minimumStockLevel: product.minimumStockLevel,
            reorderLevel: product.reorderLevel,
            reorderQuantity: product.reorderQuantity,
            isPrescriptionRequired: product.isPrescriptionRequired,
            barcodeEnabled: product.barcodeEnabled,
            description: product.description,
        });
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
        form.resetFields();
    };

    const handleSubmit = (values: any) => {
        const requestData: ProductRequest = {
            productCode: values.productCode,
            productName: values.productName,
            companyId: values.companyId,
            drugId: values.drugId,
            categoryId: values.categoryId,
            hsnCodeId: values.hsnCodeId,
            packagingType: values.packagingType,
            packSize: values.packSize,
            unitOfMeasure: values.unitOfMeasure,
            mrp: values.mrp,
            purchaseRate: values.purchaseRate,
            sellingRate: values.sellingRate,
            minimumStockLevel: values.minimumStockLevel,
            reorderLevel: values.reorderLevel,
            reorderQuantity: values.reorderQuantity,
            isPrescriptionRequired: values.isPrescriptionRequired,
            barcodeEnabled: values.barcodeEnabled,
            description: values.description,
        };

        if (editingProduct) {
            updateMutation.mutate({ id: editingProduct.id, data: requestData });
        } else {
            createMutation.mutate(requestData);
        }
    };

    return (
        <div className="products-page">
            <div className="page-header">
                <Title level={2} className="page-title">Products Management</Title>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setIsModalOpen(true)}
                    size="large"
                >
                    Add Product
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={products}
                loading={isLoading}
                rowKey="id"
                scroll={{ x: 1400 }}
                pagination={{
                    current: currentPage + 1,
                    pageSize: pageSize,
                    total: productsData?.totalElements || 0,
                    showSizeChanger: false,
                    showTotal: (total) => `Total ${total} products`,
                    onChange: (page) => setCurrentPage(page - 1),
                }}
            />

            <Modal
                title={editingProduct ? 'Edit Product' : 'Add Product'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={800}
            >
                <Form form={form} onFinish={handleSubmit} layout="vertical">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="productCode" label="Product Code" rules={[{ required: true, message: 'Product code is required' }]}>
                                <Input placeholder="e.g., PRD-001" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="productName" label="Product Name" rules={[{ required: true, message: 'Product name is required' }]}>
                                <Input placeholder="Product name" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="companyId" label="Company / Manufacturer" rules={[{ required: true, message: 'Company is required' }]}>
                                <Select placeholder="Select company" showSearch optionFilterProp="children">
                                    {companies.map((company: Company) => (
                                        <Option key={company.id} value={company.id}>
                                            {company.companyName}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="drugId" label="Drug (Optional)">
                                <Select placeholder="Select drug" showSearch optionFilterProp="children" allowClear>
                                    {drugs.map((drug: Drug) => (
                                        <Option key={drug.id} value={drug.id}>
                                            {drug.name}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="categoryId" label="Category">
                                <Select placeholder="Select category" allowClear>
                                    {categories.map((category: Category) => (
                                        <Option key={category.id} value={category.id}>
                                            {category.categoryName}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="hsnCodeId" label="HSN Code">
                                <Select placeholder="Select HSN code" showSearch optionFilterProp="children" allowClear>
                                    {hsnCodes.map((hsn: HsnCode) => (
                                        <Option key={hsn.id} value={hsn.id}>
                                            {hsn.hsnCode} - {hsn.description}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="packagingType" label="Packaging Type">
                                <Input placeholder="e.g., Bottle, Strip, Box" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="packSize" label="Pack Size">
                                <Input placeholder="e.g., 10, 100" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="unitOfMeasure" label="Unit of Measure">
                                <Select placeholder="Select unit" allowClear>
                                    <Option value="Tablets">Tablets</Option>
                                    <Option value="Capsules">Capsules</Option>
                                    <Option value="ml">ml</Option>
                                    <Option value="gm">gm</Option>
                                    <Option value="Units">Units</Option>
                                    <Option value="Vials">Vials</Option>
                                    <Option value="Strips">Strips</Option>
                                    <Option value="Boxes">Boxes</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="mrp" label="MRP" rules={[{ required: true, message: 'MRP is required' }]}>
                                <InputNumber min={0} prefix="₹" style={{ width: '100%' }} placeholder="0.00" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="purchaseRate" label="Purchase Rate">
                                <InputNumber min={0} prefix="₹" style={{ width: '100%' }} placeholder="0.00" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="sellingRate" label="Selling Rate">
                                <InputNumber min={0} prefix="₹" style={{ width: '100%' }} placeholder="0.00" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="minimumStockLevel" label="Minimum Stock Level">
                                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="reorderLevel" label="Reorder Level">
                                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="reorderQuantity" label="Reorder Quantity">
                                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="isPrescriptionRequired" valuePropName="checked">
                                <Checkbox>Prescription Required</Checkbox>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="barcodeEnabled" valuePropName="checked">
                                <Checkbox>Barcode Enabled</Checkbox>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="description" label="Description">
                        <TextArea rows={3} placeholder="Product description" maxLength={500} showCount />
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                                {editingProduct ? 'Update' : 'Create'}
                            </Button>
                            <Button onClick={handleCancel}>Cancel</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
