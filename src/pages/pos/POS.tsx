import { useState, useEffect } from 'react';
import { Card, Input, Button, Table, Typography, Space, InputNumber, Select, message } from 'antd';
import { BarcodeOutlined, ShoppingCartOutlined, DeleteOutlined } from '@ant-design/icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { posAPI, POSCartItem } from '@/api/pos';
import './POS.css';

const { Title, Text } = Typography;

export const POS = () => {
    const [sessionId, setSessionId] = useState<string>('');
    const [barcode, setBarcode] = useState('');
    const [quantity, setQuantity] = useState(1);

    // Create session on mount
    useEffect(() => {
        posAPI.createSession().then(setSessionId);
    }, []);

    const { data: cart, refetch: refetchCart } = useQuery({
        queryKey: ['pos-cart', sessionId],
        queryFn: () => posAPI.getCart(sessionId),
        enabled: !!sessionId,
    });

    const addToCartMutation = useMutation({
        mutationFn: (data: { barcode: string; quantity: number }) =>
            posAPI.scanAndAddToCart(sessionId, data),
        onSuccess: () => {
            message.success('Item added to cart');
            setBarcode('');
            setQuantity(1);
            refetchCart();
        },
        onError: () => {
            message.error('Failed to add item');
        },
    });

    const removeItemMutation = useMutation({
        mutationFn: (itemId: string) => posAPI.removeItem(sessionId, itemId),
        onSuccess: () => {
            message.success('Item removed');
            refetchCart();
        },
    });

    const checkoutMutation = useMutation({
        mutationFn: (paymentMethod: string) => posAPI.checkout(sessionId, paymentMethod),
        onSuccess: (invoiceId) => {
            message.success(`Sale completed! Invoice: ${invoiceId}`);
            // Create new session
            posAPI.createSession().then(setSessionId);
        },
    });

    const handleScan = () => {
        if (!barcode) {
            message.warning('Please enter a barcode');
            return;
        }
        addToCartMutation.mutate({ barcode, quantity });
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleScan();
        }
    };

    const columns = [
        { title: 'Product', dataIndex: 'drugName', key: 'drugName' },
        { title: 'Batch', dataIndex: 'batchNumber', key: 'batchNumber' },
        { title: 'Qty', dataIndex: 'quantity', key: 'quantity' },
        {
            title: 'Unit Price',
            dataIndex: 'unitPrice',
            key: 'unitPrice',
            render: (val: number) => `₹${val.toFixed(2)}`
        },
        {
            title: 'GST',
            dataIndex: 'gstAmount',
            key: 'gstAmount',
            render: (val: number) => `₹${val.toFixed(2)}`
        },
        {
            title: 'Total',
            dataIndex: 'totalAmount',
            key: 'totalAmount',
            render: (val: number) => `₹${val.toFixed(2)}`
        },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: POSCartItem) => (
                <Button
                    type="link"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removeItemMutation.mutate(record.id)}
                >
                    Remove
                </Button>
            ),
        },
    ];

    return (
        <div className="pos-page">
            <Title level={2}>Point of Sale</Title>

            <div className="pos-container">
                {/* Scanner Section */}
                <Card className="scanner-section" title="Scan Product">
                    <Space direction="vertical" style={{ width: '100%' }} size="large">
                        <div className="barcode-input">
                            <Input
                                size="large"
                                prefix={<BarcodeOutlined />}
                                placeholder="Scan or enter barcode"
                                value={barcode}
                                onChange={(e) => setBarcode(e.target.value)}
                                onKeyPress={handleKeyPress}
                                autoFocus
                            />
                        </div>

                        <div className="quantity-input">
                            <Text>Quantity:</Text>
                            <InputNumber
                                min={1}
                                value={quantity}
                                onChange={(val) => setQuantity(val || 1)}
                                style={{ width: '100%', marginTop: 8 }}
                                size="large"
                            />
                        </div>

                        <Button
                            type="primary"
                            size="large"
                            block
                            icon={<ShoppingCartOutlined />}
                            onClick={handleScan}
                            loading={addToCartMutation.isPending}
                        >
                            Add to Cart
                        </Button>
                    </Space>
                </Card>

                {/* Cart Section */}
                <Card className="cart-section" title="Shopping Cart">
                    <Table
                        columns={columns}
                        dataSource={cart?.items || []}
                        rowKey="id"
                        pagination={false}
                        size="small"
                        scroll={{ y: 300 }}
                    />

                    <div className="cart-summary">
                        <div className="summary-row">
                            <Text>Subtotal:</Text>
                            <Text strong>₹{cart?.subtotal.toFixed(2) || '0.00'}</Text>
                        </div>
                        <div className="summary-row">
                            <Text>GST:</Text>
                            <Text strong>₹{cart?.totalGst.toFixed(2) || '0.00'}</Text>
                        </div>
                        <div className="summary-row grand-total">
                            <Title level={4}>Grand Total:</Title>
                            <Title level={3} style={{ color: '#52c41a', margin: 0 }}>
                                ₹{cart?.grandTotal.toFixed(2) || '0.00'}
                            </Title>
                        </div>
                    </div>

                    <Space style={{ width: '100%', marginTop: 16 }}>
                        <Select
                            defaultValue="CASH"
                            style={{ width: 150 }}
                            options={[
                                { value: 'CASH', label: 'Cash' },
                                { value: 'CARD', label: 'Card' },
                                { value: 'UPI', label: 'UPI' },
                            ]}
                        />
                        <Button
                            type="primary"
                            size="large"
                            onClick={() => checkoutMutation.mutate('CASH')}
                            disabled={!cart?.items?.length}
                            loading={checkoutMutation.isPending}
                            style={{ flex: 1 }}
                        >
                            Complete Sale
                        </Button>
                    </Space>
                </Card>
            </div>
        </div>
    );
};
