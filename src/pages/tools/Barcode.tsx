import { Card } from 'antd';
import './Barcode.css';

export const Barcode = () => {
    return (
        <div className="barcode-container">
            <Card>
                <h1>Barcode Management</h1>
                <p>Generate barcodes (EAN-13, CODE-128, QR) and print labels</p>
            </Card>
        </div>
    );
};
