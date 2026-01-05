import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, message, Space, Popconfirm, Card, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, FolderOutlined } from '@ant-design/icons';
import { masterDataAPI, Category } from '../../api/masterData';
import './Categories.css';

const { Option } = Select;

export const Categories = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    // Fetch categories using React Query
    const { data: categories = [], isLoading } = useQuery({
        queryKey: ['categories'],
        queryFn: masterDataAPI.getCategories,
    });

    // Create category mutation
    const createMutation = useMutation({
        mutationFn: masterDataAPI.createCategory,
        onSuccess: () => {
            message.success('Category created successfully');
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            setIsModalOpen(false);
            form.resetFields();
        },
        onError: () => {
            message.error('Failed to create category');
        },
    });

    // Update category mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Category> }) =>
            masterDataAPI.updateCategory(id, data),
        onSuccess: () => {
            message.success('Category updated successfully');
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            setIsModalOpen(false);
            form.resetFields();
        },
        onError: () => {
            message.error('Failed to update category');
        },
    });

    // Delete category mutation
    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteCategory,
        onSuccess: () => {
            message.success('Category deleted successfully');
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
        onError: () => {
            message.error('Failed to delete category');
        },
    });

    const handleAdd = () => {
        setEditingCategory(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record: Category) => {
        setEditingCategory(record);
        form.setFieldsValue({
            categoryName: record.categoryName,
            description: record.description,
            parentCategoryId: record.parentCategoryId,
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        deleteMutation.mutate(id);
    };

    const handleSubmit = async (values: any) => {
        if (editingCategory) {
            updateMutation.mutate({
                id: editingCategory.id,
                data: values,
            });
        } else {
            createMutation.mutate(values);
        }
    };

    const columns = [
        {
            title: 'Category Name',
            dataIndex: 'categoryName',
            key: 'categoryName',
            render: (name: string) => (
                <div>
                    <FolderOutlined style={{ marginRight: 8, color: '#f59e0b' }} />
                    <span style={{ fontWeight: 600 }}>{name}</span>
                </div>
            ),
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            render: (description: string) => description || '-',
        },
        {
            title: 'Parent Category',
            dataIndex: 'parentCategoryName',
            key: 'parentCategoryName',
            render: (parent: string | null) => parent || '-',
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (isActive: boolean) => (
                <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                    {isActive ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: any, record: Category) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined style={{ fontSize: 16, color: '#3b82f6' }} />}
                        onClick={() => handleEdit(record)}
                        style={{ padding: '4px 8px' }}
                    />
                    <Popconfirm
                        title="Delete Category"
                        description="Are you sure you want to delete this category?"
                        onConfirm={() => handleDelete(record.id)}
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

    const filteredCategories = categories.filter(
        (category: Category) =>
            category.categoryName?.toLowerCase().includes(searchText.toLowerCase()) ||
            category.description?.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <div className="categories-container">
            <Card className="categories-card">
                <div className="categories-header">
                    <h1>Categories</h1>
                    <div className="header-actions">
                        <Input
                            placeholder="Search categories..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            className="search-input"
                            allowClear
                            style={{ width: 300 }}
                        />
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleAdd}
                            style={{
                                borderRadius: 6,
                                background: '#1f2937',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Add Category
                        </Button>
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredCategories}
                    rowKey="id"
                    loading={isLoading || createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
                    scroll={{ x: 1000 }}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} categories`,
                    }}
                    className="categories-table"
                />
            </Card>

            <Modal
                title={editingCategory ? 'Edit Category' : 'Add New Category'}
                open={isModalOpen}
                onCancel={() => {
                    setIsModalOpen(false);
                    form.resetFields();
                }}
                onOk={() => form.submit()}
                width={600}
                className="category-modal"
                confirmLoading={createMutation.isPending || updateMutation.isPending}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    autoComplete="off"
                >
                    <Form.Item
                        label="Category Name"
                        name="categoryName"
                        rules={[{ required: true, message: 'Please enter category name' }]}
                    >
                        <Input placeholder="e.g., Antibiotics" />
                    </Form.Item>

                    <Form.Item
                        label="Description"
                        name="description"
                    >
                        <Input.TextArea rows={3} placeholder="Enter category description" />
                    </Form.Item>

                    <Form.Item
                        label="Parent Category"
                        name="parentCategoryId"
                    >
                        <Select placeholder="Select parent category (optional)" allowClear>
                            {categories.map((cat: Category) => (
                                <Option key={cat.id} value={cat.id}>
                                    {cat.categoryName}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
