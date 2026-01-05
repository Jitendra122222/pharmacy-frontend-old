import { useState } from 'react';
import { Table, Button, message, Card, Modal, Form, Select, InputNumber, DatePicker, Input, Upload, Row, Col, Statistic, Space, Tabs } from 'antd';
import { PlusOutlined, EyeOutlined, InboxOutlined, UploadOutlined, DownloadOutlined, ShoppingCartOutlined, InboxOutlined as StockIcon, UnorderedListOutlined, FileAddOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryAPI, StockInRequest, Warehouse } from '@/api/inventory';
import { masterDataAPI, Drug, Supplier } from '@/api/masterData';
import { purchaseAPI, PurchaseOrder, BulkPurchaseResponse } from '@/api/purchase';
import dayjs from 'dayjs';
import type { UploadFile } from 'antd/es/upload/interface';
import './Purchase.css';

const { Option } = Select;
const { Dragger } = Upload;

export const Purchase = () => {
    const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
    const [uploadFile, setUploadFile] = useState<UploadFile | null>(null);
    const [uploadResult, setUploadResult] = useState<BulkPurchaseResponse | null>(null);
    const [uploadedProducts, setUploadedProducts] = useState<any[]>([]);
    const [poLineItems, setPOLineItems] = useState<any[]>([]);
    const [editingLineItem, setEditingLineItem] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState('list'); // 'list' or 'create'
    const [stockInForm] = Form.useForm();
    const [newPOForm] = Form.useForm();
    const [lineItemForm] = Form.useForm();
    const [uploadForm] = Form.useForm();
    const queryClient = useQueryClient();
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 20;

    // Fetch purchase orders from API
    const { data: purchaseOrdersData, isLoading } = useQuery({
        queryKey: ['purchase-orders', currentPage, pageSize],
        queryFn: () => purchaseAPI.getPurchaseOrders(currentPage, pageSize),
    });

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

    // Fetch suppliers for dropdown
    const { data: suppliers = [] } = useQuery({
        queryKey: ['suppliers'],
        queryFn: masterDataAPI.getSuppliers,
    });

    // Fetch stock data for statistics
    const { data: stocksData } = useQuery({
        queryKey: ['stocks'],
        queryFn: () => inventoryAPI.getStocks(),
    });

    const orders = purchaseOrdersData?.content || [];
    const stocks = stocksData || [];

    // Calculate statistics
    const totalStockValue = stocks.reduce((sum: number, stock: any) =>
        sum + (stock.availableQuantity * (stock.purchaseRate || 0)), 0
    );
    const lowStockItems = stocks.filter((stock: any) =>
        stock.availableQuantity <= (stock.reorderLevel || 0)
    ).length;

    const stockInMutation = useMutation({
        mutationFn: inventoryAPI.stockIn,
        onSuccess: () => {
            message.success('Stock received successfully');
            stockInForm.resetFields();
            setIsStockInModalOpen(false);
            queryClient.invalidateQueries({ queryKey: ['stocks'] });
            queryClient.invalidateQueries({ queryKey: ['batches'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || 'Failed to receive stock');
        },
    });

    const uploadInvoiceMutation = useMutation({
        mutationFn: async ({ file, supplierId, invoiceNumber, invoiceDate, remarks }: any) => {
            // Parse file to extract product info before upload
            const fileContent = await file.text();
            let products = [];

            if (file.name.endsWith('.csv')) {
                // Parse CSV
                const lines = fileContent.split('\n').slice(1); // Skip header
                products = lines.filter((line: string) => line.trim()).map((line: string) => {
                    const [productCode, productName, batchNumber, quantity, , purchasePrice, mrp] = line.split(',');
                    return { productCode, productName, batchNumber, quantity: parseInt(quantity), purchasePrice: parseFloat(purchasePrice), mrp: parseFloat(mrp) };
                });
            } else if (file.name.endsWith('.json')) {
                // Parse JSON
                products = JSON.parse(fileContent);
            }

            setUploadedProducts(products);
            return purchaseAPI.uploadInvoiceFile(file, supplierId, invoiceNumber, invoiceDate, remarks);
        },
        onSuccess: (data: BulkPurchaseResponse) => {
            setUploadResult(data);
            message.success(data.message);
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            queryClient.invalidateQueries({ queryKey: ['stocks'] });
        },
        onError: (error: any) => {
            message.error(error.response?.data?.message || 'Failed to upload invoice');
            setUploadedProducts([]);
        },
    });

    const handleReceiveStock = (record: PurchaseOrder) => {
        setSelectedPO(record);
        setIsStockInModalOpen(true);
    };

    const handleStockInSubmit = (values: any) => {
        const request: StockInRequest = {
            productId: values.productId,
            warehouseId: values.warehouseId,
            batchNumber: values.batchNumber,
            quantity: values.quantity,
            purchaseRate: values.purchaseRate,
            sellingRate: values.sellingRate,
            mrp: values.mrp,
            manufacturingDate: values.manufacturingDate ? values.manufacturingDate.format('YYYY-MM-DD') : undefined,
            expiryDate: values.expiryDate ? values.expiryDate.format('YYYY-MM-DD') : undefined,
        };

        stockInMutation.mutate(request);
    };

    const handleStockInCancel = () => {
        setIsStockInModalOpen(false);
        setSelectedPO(null);
        stockInForm.resetFields();
    };

    const handleNewPOSubmit = () => {
        if (poLineItems.length === 0) {
            message.error('Please add at least one product');
            return;
        }

        // Calculate totals
        const totals = poLineItems.reduce((acc, item) => {
            const lineTotal = item.quantity * item.rate - (item.discount || 0);
            return {
                subtotal: acc.subtotal + lineTotal,
                totalDiscount: acc.totalDiscount + (item.discount || 0),
            };
        }, { subtotal: 0, totalDiscount: 0 });

        message.success(`Purchase Order created with ${poLineItems.length} items. Total: ₹${totals.subtotal.toFixed(2)}`);
        newPOForm.resetFields();
        lineItemForm.resetFields();
        setPOLineItems([]);
        setEditingLineItem(null);
        setActiveTab('list'); // Switch back to list view
    };

    const handleAddLineItem = (values: any) => {
        const lineItem = {
            ...values,
            id: editingLineItem !== null ? poLineItems[editingLineItem].id : Date.now(),
        };

        if (editingLineItem !== null) {
            // Update existing line item
            const newItems = [...poLineItems];
            newItems[editingLineItem] = lineItem;
            setPOLineItems(newItems);
            setEditingLineItem(null);
        } else {
            // Add new line item
            setPOLineItems([...poLineItems, lineItem]);
        }

        lineItemForm.resetFields();
        message.success(editingLineItem !== null ? 'Item updated' : 'Item added');
    };

    const handleEditLineItem = (index: number) => {
        setEditingLineItem(index);
        const item = poLineItems[index];
        lineItemForm.setFieldsValue(item);
    };

    const handleDeleteLineItem = (index: number) => {
        setPOLineItems(poLineItems.filter((_, i) => i !== index));
        message.success('Item removed');
    };

    const handleUploadSubmit = (values: any) => {
        if (!uploadFile) {
            message.error('Please select a file to upload');
            return;
        }

        uploadInvoiceMutation.mutate({
            file: uploadFile.originFileObj,
            supplierId: values.supplierId,
            invoiceNumber: values.invoiceNumber,
            invoiceDate: values.invoiceDate.format('YYYY-MM-DD'),
            remarks: values.remarks,
        });
    };

    const handleDownloadTemplate = async (type: 'csv' | 'json') => {
        try {
            const template = type === 'csv'
                ? await purchaseAPI.downloadCsvTemplate()
                : await purchaseAPI.downloadJsonTemplate();

            const blob = new Blob([template], {
                type: type === 'csv' ? 'text/csv' : 'application/json',
            });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `bulk_purchase_template.${type}`;
            link.click();
            window.URL.revokeObjectURL(url);
            message.success(`${type.toUpperCase()} template downloaded`);
        } catch (error) {
            message.error(`Failed to download ${type.toUpperCase()} template`);
        }
    };

    const uploadProps = {
        maxCount: 1,
        beforeUpload: (file: any) => {
            const isValidType = file.type === 'text/csv' ||
                file.type === 'application/json' ||
                file.type === 'application/vnd.ms-excel' ||
                file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

            if (!isValidType) {
                message.error('You can only upload CSV, JSON, or Excel files!');
                return false;
            }

            const isLt5M = file.size / 1024 / 1024 < 5;
            if (!isLt5M) {
                message.error('File must be smaller than 5MB!');
                return false;
            }

            setUploadFile(file);
            return false; // Prevent auto upload
        },
        onRemove: () => {
            setUploadFile(null);
        },
    };

    const columns = [
        {
            title: 'PO Number',
            dataIndex: 'poNumber',
            key: 'poNumber',
            render: (num: string) => <span style={{ fontWeight: 600 }}>{num}</span>
        },
        {
            title: 'Supplier',
            dataIndex: 'supplierName',
            key: 'supplierName'
        },
        {
            title: 'Order Date',
            dataIndex: 'orderDate',
            key: 'orderDate',
            render: (date: string) => dayjs(date).format('DD/MM/YYYY')
        },
        {
            title: 'Expected Date',
            dataIndex: 'expectedDate',
            key: 'expectedDate',
            render: (date: string) => date ? dayjs(date).format('DD/MM/YYYY') : '-'
        },
        {
            title: 'Amount',
            dataIndex: 'totalAmount',
            key: 'totalAmount',
            align: 'right' as const,
            render: (amount: number) => amount ? `₹${amount.toLocaleString()}` : '-'
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <span className={`status-badge ${status?.toLowerCase()}`}>{status}</span>
            )
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: any, record: PurchaseOrder) => (
                <div style={{ display: 'flex', gap: '8px' }}>
                    <Button type="link" icon={<EyeOutlined />}>View</Button>
                    <Button
                        type="link"
                        icon={<InboxOutlined />}
                        onClick={() => handleReceiveStock(record)}
                    >
                        Receive Stock
                    </Button>
                </div>
            )
        }
    ];

    return (
        <div className="purchase-container">
            <Card className="purchase-card">
                <div className="purchase-header">
                    <div>
                        <h1>Purchase Orders</h1>
                        <p>Manage purchase orders and GRN</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <Button
                            type="default"
                            icon={<UploadOutlined />}
                            onClick={() => setIsUploadModalOpen(true)}
                        >
                            Upload Invoice
                        </Button>
                    </div>
                </div>

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={[
                        {
                            key: 'list',
                            label: (
                                <span>
                                    <UnorderedListOutlined />
                                    Purchase Orders List
                                </span>
                            ),
                            children: (
                                <>
                                    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                                        <Col xs={24} sm={12} md={8}>
                                            <Card className="stat-card">
                                                <Statistic
                                                    title="Total Stock Value"
                                                    value={totalStockValue}
                                                    prefix="₹"
                                                    precision={2}
                                                    valueStyle={{ color: '#3b82f6' }}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={12} md={8}>
                                            <Card className="stat-card">
                                                <Statistic
                                                    title="Low Stock Items"
                                                    value={lowStockItems}
                                                    valueStyle={{ color: lowStockItems > 0 ? '#ef4444' : '#10b981' }}
                                                    prefix={<StockIcon />}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={12} md={8}>
                                            <Card className="stat-card">
                                                <Statistic
                                                    title="Total Purchase Orders"
                                                    value={purchaseOrdersData?.totalElements || 0}
                                                    prefix={<ShoppingCartOutlined />}
                                                    valueStyle={{ color: '#8b5cf6' }}
                                                />
                                            </Card>
                                        </Col>
                                    </Row>

                                    <Table
                                        columns={columns}
                                        dataSource={orders}
                                        rowKey="id"
                                        loading={isLoading}
                                        pagination={{
                                            current: currentPage + 1,
                                            pageSize: pageSize,
                                            total: purchaseOrdersData?.totalElements || 0,
                                            showSizeChanger: false,
                                            showTotal: (total) => `Total ${total} orders`,
                                            onChange: (page) => setCurrentPage(page - 1),
                                        }}
                                    />
                                </>
                            ),
                        },
                        {
                            key: 'create',
                            label: (
                                <span>
                                    <FileAddOutlined />
                                    Create Purchase Order
                                </span>
                            ),
                            children: (
                                <Form form={newPOForm} layout="vertical">
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: 24 }}>
                                        <Form.Item
                                            name="supplierId"
                                            label="Supplier"
                                            rules={[{ required: true, message: 'Please select a supplier' }]}
                                        >
                                            <Select placeholder="Select supplier" showSearch>
                                                {suppliers.map((supplier: Supplier) => (
                                                    <Option key={supplier.id} value={supplier.id}>
                                                        {supplier.supplierName}
                                                    </Option>
                                                ))}
                                            </Select>
                                        </Form.Item>

                                        <Form.Item
                                            name="invoiceNumber"
                                            label="Invoice Number"
                                            rules={[{ required: true, message: 'Required' }]}
                                        >
                                            <Input placeholder="INV-001" />
                                        </Form.Item>

                                        <Form.Item
                                            name="invoiceDate"
                                            label="Invoice Date"
                                            rules={[{ required: true, message: 'Required' }]}
                                        >
                                            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                                        </Form.Item>
                                    </div>

                                    <h4 style={{ marginBottom: 16 }}>Add Products</h4>

                                    <Form form={lineItemForm} layout="vertical" onFinish={handleAddLineItem}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                                            <Form.Item name="productId" label="Product" rules={[{ required: true }]}>
                                                <Select placeholder="Search and select product" showSearch optionFilterProp="children">
                                                    {drugs.map((drug: Drug) => (
                                                        <Option key={drug.id} value={drug.id}>
                                                            {drug.name}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>

                                            <Form.Item name="quantity" label="Qty" rules={[{ required: true }]}>
                                                <InputNumber min={1} style={{ width: '100%' }} placeholder="0" />
                                            </Form.Item>

                                            <Form.Item name="batchNumber" label="Batch">
                                                <Input placeholder="BATCH001" />
                                            </Form.Item>

                                            <Form.Item name="expiryDate" label="Expiry">
                                                <DatePicker style={{ width: '100%' }} format="MM/YYYY" picker="month" />
                                            </Form.Item>

                                            <Form.Item name="rate" label="Rate" rules={[{ required: true }]}>
                                                <InputNumber min={0} prefix="₹" style={{ width: '100%' }} placeholder="0.00" />
                                            </Form.Item>

                                            <Form.Item name="mrp" label="MRP" rules={[{ required: true }]}>
                                                <InputNumber min={0} prefix="₹" style={{ width: '100%' }} placeholder="0.00" />
                                            </Form.Item>

                                            <Form.Item name="discount" label="Disc.">
                                                <InputNumber min={0} prefix="₹" style={{ width: '100%' }} placeholder="0" />
                                            </Form.Item>

                                            <Form.Item label=" ">
                                                <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                                                    {editingLineItem !== null ? 'Update' : 'Add'}
                                                </Button>
                                            </Form.Item>
                                        </div>
                                    </Form>

                                    {poLineItems.length > 0 && (
                                        <div style={{ marginTop: 24 }}>
                                            <Table
                                                dataSource={poLineItems}
                                                rowKey="id"
                                                pagination={false}
                                                size="small"
                                                scroll={{ y: 300 }}
                                                columns={[
                                                    {
                                                        title: 'Product',
                                                        dataIndex: 'productId',
                                                        key: 'product',
                                                        render: (id: string) => {
                                                            const drug = drugs.find((d: Drug) => d.id === id);
                                                            return drug?.name || id;
                                                        },
                                                    },
                                                    {
                                                        title: 'Quantity',
                                                        dataIndex: 'quantity',
                                                        key: 'quantity',
                                                        width: 80,
                                                        align: 'right' as const,
                                                    },
                                                    {
                                                        title: 'Batch',
                                                        dataIndex: 'batchNumber',
                                                        key: 'batchNumber',
                                                        width: 100,
                                                        render: (val: string) => val || '-',
                                                    },
                                                    {
                                                        title: 'Expiry',
                                                        dataIndex: 'expiryDate',
                                                        key: 'expiryDate',
                                                        width: 100,
                                                        render: (val: any) => val ? dayjs(val).format('MM/YYYY') : '-',
                                                    },
                                                    {
                                                        title: 'Rate',
                                                        dataIndex: 'rate',
                                                        key: 'rate',
                                                        width: 100,
                                                        align: 'right' as const,
                                                        render: (val: number) => `₹${val.toFixed(2)}`,
                                                    },
                                                    {
                                                        title: 'MRP',
                                                        dataIndex: 'mrp',
                                                        key: 'mrp',
                                                        width: 100,
                                                        align: 'right' as const,
                                                        render: (val: number) => `₹${val.toFixed(2)}`,
                                                    },
                                                    {
                                                        title: 'Discount',
                                                        dataIndex: 'discount',
                                                        key: 'discount',
                                                        width: 90,
                                                        align: 'right' as const,
                                                        render: (val: number) => val ? `₹${val.toFixed(2)}` : '-',
                                                    },
                                                    {
                                                        title: 'Total',
                                                        key: 'total',
                                                        width: 100,
                                                        align: 'right' as const,
                                                        render: (_: any, record: any) => {
                                                            const total = record.quantity * record.rate - (record.discount || 0);
                                                            return `₹${total.toFixed(2)}`;
                                                        },
                                                    },
                                                    {
                                                        title: 'Action',
                                                        key: 'action',
                                                        width: 120,
                                                        render: (_: any, __: any, index: number) => (
                                                            <Space size="small">
                                                                <Button type="link" size="small" onClick={() => handleEditLineItem(index)}>
                                                                    Edit
                                                                </Button>
                                                                <Button type="link" danger size="small" onClick={() => handleDeleteLineItem(index)}>
                                                                    Delete
                                                                </Button>
                                                            </Space>
                                                        ),
                                                    },
                                                ]}
                                            />

                                            <div style={{ marginTop: 16, textAlign: 'right', borderTop: '2px solid #e5e7eb', paddingTop: 16 }}>
                                                <div style={{ display: 'inline-block', textAlign: 'left' }}>
                                                    {(() => {
                                                        const totals = poLineItems.reduce((acc, item) => {
                                                            const lineTotal = item.quantity * item.rate - (item.discount || 0);
                                                            return {
                                                                subtotal: acc.subtotal + lineTotal,
                                                                totalDiscount: acc.totalDiscount + (item.discount || 0),
                                                            };
                                                        }, { subtotal: 0, totalDiscount: 0 });

                                                        return (
                                                            <>
                                                                <div style={{ marginBottom: 8 }}>
                                                                    <span style={{ fontWeight: 600, marginRight: 16 }}>Total Discount:</span>
                                                                    <span>₹{totals.totalDiscount.toFixed(2)}</span>
                                                                </div>
                                                                <div style={{ fontSize: 16, fontWeight: 700 }}>
                                                                    <span style={{ marginRight: 16 }}>Grand Total:</span>
                                                                    <span style={{ color: '#3b82f6' }}>₹{totals.subtotal.toFixed(2)}</span>
                                                                </div>
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ marginTop: 24, display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <Button onClick={() => {
                                            newPOForm.resetFields();
                                            lineItemForm.resetFields();
                                            setPOLineItems([]);
                                            setEditingLineItem(null);
                                            setActiveTab('list');
                                        }}>Cancel</Button>
                                        <Button type="primary" onClick={handleNewPOSubmit} disabled={poLineItems.length === 0}>
                                            Create Purchase Order ({poLineItems.length} items)
                                        </Button>
                                    </div>
                                </Form>
                            ),
                        },
                    ]}
                />
            </Card>

            {/* Stock-In Modal */}
            <Modal
                title={`Receive Stock - ${selectedPO?.poNumber || ''}`}
                open={isStockInModalOpen}
                onCancel={handleStockInCancel}
                footer={null}
                width={700}
            >
                <Form form={stockInForm} layout="vertical" onFinish={handleStockInSubmit}>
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
                        name="batchNumber"
                        label="Batch Number"
                        rules={[{ required: true, message: 'Please enter batch number' }]}
                    >
                        <Input placeholder="Enter batch number" />
                    </Form.Item>

                    <Form.Item
                        name="quantity"
                        label="Quantity"
                        rules={[{ required: true, message: 'Please enter quantity' }]}
                    >
                        <InputNumber style={{ width: '100%' }} min={1} placeholder="Enter quantity" />
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <Form.Item
                            name="purchaseRate"
                            label="Purchase Rate"
                            rules={[{ required: true, message: 'Required' }]}
                        >
                            <InputNumber style={{ width: '100%' }} min={0} prefix="₹" placeholder="0.00" />
                        </Form.Item>

                        <Form.Item
                            name="sellingRate"
                            label="Selling Rate"
                        >
                            <InputNumber style={{ width: '100%' }} min={0} prefix="₹" placeholder="0.00" />
                        </Form.Item>

                        <Form.Item
                            name="mrp"
                            label="MRP"
                            rules={[{ required: true, message: 'Required' }]}
                        >
                            <InputNumber style={{ width: '100%' }} min={0} prefix="₹" placeholder="0.00" />
                        </Form.Item>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item name="manufacturingDate" label="Manufacturing Date">
                            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                        </Form.Item>

                        <Form.Item name="expiryDate" label="Expiry Date">
                            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                        </Form.Item>
                    </div>

                    <Form.Item>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <Button onClick={handleStockInCancel}>Cancel</Button>
                            <Button type="primary" htmlType="submit" loading={stockInMutation.isPending}>
                                Receive Stock
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Invoice Upload Modal */}
            <Modal
                title="Upload Supplier Invoice"
                open={isUploadModalOpen}
                onCancel={() => {
                    uploadForm.resetFields();
                    setUploadFile(null);
                    setUploadResult(null);
                    setIsUploadModalOpen(false);
                }}
                footer={null}
                width={700}
            >
                <div style={{ marginBottom: 16 }}>
                    <Button
                        icon={<DownloadOutlined />}
                        onClick={() => handleDownloadTemplate('csv')}
                        style={{ marginRight: 8 }}
                    >
                        Download CSV Template
                    </Button>
                    <Button
                        icon={<DownloadOutlined />}
                        onClick={() => handleDownloadTemplate('json')}
                    >
                        Download JSON Template
                    </Button>
                </div>

                <Form form={uploadForm} layout="vertical" onFinish={handleUploadSubmit}>
                    <Form.Item
                        name="supplierId"
                        label="Supplier"
                        rules={[{ required: true, message: 'Please select a supplier' }]}
                    >
                        <Select placeholder="Select supplier" showSearch>
                            {suppliers.map((supplier: Supplier) => (
                                <Option key={supplier.id} value={supplier.id}>
                                    {supplier.supplierName}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="invoiceNumber"
                        label="Invoice Number"
                        rules={[{ required: true, message: 'Please enter invoice number' }]}
                    >
                        <Input placeholder="Enter invoice number" />
                    </Form.Item>

                    <Form.Item
                        name="invoiceDate"
                        label="Invoice Date"
                        rules={[{ required: true, message: 'Please select invoice date' }]}
                    >
                        <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                    </Form.Item>

                    <Form.Item name="remarks" label="Remarks">
                        <Input.TextArea rows={2} placeholder="Additional notes" />
                    </Form.Item>

                    <Form.Item label="Upload File" required>
                        <Dragger {...uploadProps}>
                            <p className="ant-upload-drag-icon">
                                <InboxOutlined />
                            </p>
                            <p className="ant-upload-text">Click or drag file to upload</p>
                            <p className="ant-upload-hint">
                                Support CSV, JSON, or Excel files (max 5MB)
                            </p>
                        </Dragger>
                    </Form.Item>

                    {uploadResult && (
                        <div style={{
                            padding: 16,
                            background: uploadResult.failedItems > 0 ? '#fff7e6' : '#f6ffed',
                            border: `1px solid ${uploadResult.failedItems > 0 ? '#ffd591' : '#b7eb8f'}`,
                            borderRadius: 4,
                            marginBottom: 16
                        }}>
                            <div><strong>Upload Result:</strong></div>
                            <div>PO Number: {uploadResult.purchaseOrderNumber}</div>
                            <div>Total Items: {uploadResult.totalItems}</div>
                            <div style={{ color: '#52c41a' }}>Successful: {uploadResult.successfulItems}</div>
                            {uploadResult.failedItems > 0 && (
                                <div style={{ color: '#fa8c16' }}>Failed: {uploadResult.failedItems}</div>
                            )}
                            <div>{uploadResult.message}</div>
                        </div>
                    )}

                    {uploadedProducts.length > 0 && (
                        <div style={{ marginBottom: 16 }}>
                            <h4>Product Details</h4>
                            <Table
                                dataSource={uploadedProducts}
                                rowKey={(record, index) => `product-${index}`}
                                pagination={false}
                                size="small"
                                scroll={{ y: 300 }}
                                columns={[
                                    {
                                        title: 'Product Code',
                                        dataIndex: 'productCode',
                                        key: 'productCode',
                                        width: 120,
                                    },
                                    {
                                        title: 'Product Name',
                                        dataIndex: 'productName',
                                        key: 'productName',
                                    },
                                    {
                                        title: 'Batch',
                                        dataIndex: 'batchNumber',
                                        key: 'batchNumber',
                                        width: 120,
                                    },
                                    {
                                        title: 'Quantity',
                                        dataIndex: 'quantity',
                                        key: 'quantity',
                                        width: 100,
                                        align: 'right' as const,
                                    },
                                    {
                                        title: 'Purchase Price',
                                        dataIndex: 'purchasePrice',
                                        key: 'purchasePrice',
                                        width: 120,
                                        align: 'right' as const,
                                        render: (val: number) => `₹${val?.toFixed(2)}`,
                                    },
                                    {
                                        title: 'MRP',
                                        dataIndex: 'mrp',
                                        key: 'mrp',
                                        width: 100,
                                        align: 'right' as const,
                                        render: (val: number) => `₹${val?.toFixed(2)}`,
                                    },
                                ]}
                            />
                        </div>
                    )}

                    <Form.Item>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <Button onClick={() => {
                                uploadForm.resetFields();
                                setUploadFile(null);
                                setUploadResult(null);
                                setUploadedProducts([]);
                                setIsUploadModalOpen(false);
                            }}>Cancel</Button>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={uploadInvoiceMutation.isPending}
                                disabled={!uploadFile}
                            >
                                Upload Invoice
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            </Modal>
        </div >
    );
};
