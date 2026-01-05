import { Card } from 'antd';
import './Payments.css';

export const Payments = () => {
    return (
        <div className="payments-container">
            <Card>
                <h1>Payments Management</h1>
                <p>Track and manage payments, reconciliation, and outstanding balances</p>
            </Card>
        </div>
    );
};
