import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, Space, Popconfirm, Typography, App, Card } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { masterDataAPI, Company } from '@/api/masterData';
import './Companies.css';

const { Title } = Typography;

export const Companies = () => {
    const { message } = App.useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState<Company | null>(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: companies, isLoading } = useQuery({
        queryKey: ['companies'],
        queryFn: () => masterDataAPI.getCompanies(),
    });

    const createMutation = useMutation({
        mutationFn: masterDataAPI.createCompany,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['companies'] });
            message.success('Company created successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to create company');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Company> }) =>
            masterDataAPI.updateCompany(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['companies'] });
            message.success('Company updated successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to update company');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteCompany,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['companies'] });
            message.success('Company deleted successfully');
        },
        onError: () => {
            message.error('Failed to delete company');
        },
    });

    const columns = [
        {
            title: 'Company Name',
            dataIndex: 'companyName',
            key: 'companyName',
            width: 250,
            sorter: (a: Company, b: Company) => a.companyName.localeCompare(b.companyName),
        },
        {
            title: 'Short Name',
            dataIndex: 'shortName',
            key: 'shortName',
            width: 120,
        },
        {
            title: 'Contact Person',
            dataIndex: 'contactPerson',
            key: 'contactPerson',
            width: 150,
        },
        {
            title: 'Phone',
            dataIndex: 'phone',
            key: 'phone',
            width: 150,
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            width: 200,
        },
        {
            title: 'GST Number',
            dataIndex: 'gstNumber',
            key: 'gstNumber',
            width: 180,
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 100,
            render: (isActive: boolean) => (
                <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                    {isActive ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right' as const,
            width: 120,
            render: (_: any, record: Company) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined style={{ fontSize: 16, color: '#3b82f6' }} />}
                        onClick={() => handleEdit(record)}
                        style={{ padding: '4px 8px' }}
                    />
                    <Popconfirm
                        title="Delete Company"
                        description="Are you sure you want to delete this company?"
                        onConfirm={() => deleteMutation.mutate(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button
                            type="text"
                            icon={<DeleteOutlined style={{ fontSize: 16, color: '#ef4444' }} />}
                            style={{ padding: '4px 8px' }}
                        />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const handleEdit = (company: Company) => {
        setEditingCompany(company);
        form.setFieldsValue(company);
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingCompany(null);
        form.resetFields();
    };

    const handleSubmit = (values: any) => {
        if (editingCompany) {
            updateMutation.mutate({ id: editingCompany.id, data: values });
        } else {
            createMutation.mutate(values);
        }
    };

    // Filter companies based on search text
    const filteredCompanies = Array.isArray(companies)
        ? companies.filter(
            (company) =>
                company.companyName?.toLowerCase().includes(searchText.toLowerCase()) ||
                company.shortName?.toLowerCase().includes(searchText.toLowerCase()) ||
                company.contactPerson?.toLowerCase().includes(searchText.toLowerCase()) ||
                company.email?.toLowerCase().includes(searchText.toLowerCase()) ||
                company.phone?.toLowerCase().includes(searchText.toLowerCase())
        )
        : [];

    return (
        <div className="companies-page">
            <Card className="companies-card">
                <div className="companies-header">
                    <Title level={2}>Companies</Title>
                    <div className="header-actions">
                        <Input
                            placeholder="Search..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            className="search-input"
                            allowClear
                            style={{ width: 300 }}
                        />
                        <Button
                            icon={<SearchOutlined />}
                            style={{
                                borderRadius: 6,
                                background: 'white',
                                border: '1px solid #d1d5db',
                                color: '#6b7280'
                            }}
                        >
                            Filter
                        </Button>
                        <Button
                            type="primary"
                            onClick={() => setIsModalOpen(true)}
                            style={{
                                borderRadius: 6,
                                background: '#1f2937',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Add Company
                        </Button>
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredCompanies}
                    loading={isLoading}
                    rowKey="id"
                    scroll={{ x: 1500 }}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} companies`,
                    }}
                    className="companies-table"
                />
            </Card>

            <Modal
                title={editingCompany ? 'Edit Company' : 'Add Company'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={700}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{ isActive: true }}
                >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <Form.Item name="companyName" label="Company Name" rules={[{ required: true }]}>
                            <Input placeholder="Enter company name" />
                        </Form.Item>

                        <Form.Item name="shortName" label="Short Name" rules={[{ required: true }]}>
                            <Input placeholder="e.g., ABC Ltd" />
                        </Form.Item>

                        <Form.Item name="contactPerson" label="Contact Person">
                            <Input placeholder="Contact person name" />
                        </Form.Item>

                        <Form.Item name="phone" label="Phone">
                            <Input placeholder="Phone number" />
                        </Form.Item>

                        <Form.Item name="email" label="Email">
                            <Input type="email" placeholder="email@example.com" />
                        </Form.Item>

                        <Form.Item name="gstNumber" label="GST Number">
                            <Input placeholder="GST registration number" />
                        </Form.Item>
                    </div>

                    <Form.Item name="website" label="Website">
                        <Input placeholder="www.example.com" />
                    </Form.Item>

                    <Form.Item name="address" label="Address">
                        <Input.TextArea rows={3} placeholder="Company address" />
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                                {editingCompany ? 'Update' : 'Create'}
                            </Button>
                            <Button onClick={handleCancel}>Cancel</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
