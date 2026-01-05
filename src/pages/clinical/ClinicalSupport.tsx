import { Card } from 'antd';
import './ClinicalSupport.css';

export const ClinicalSupport = () => {
    return (
        <div className="clinical-container">
            <Card>
                <h1>Clinical Decision Support</h1>
                <p>Drug interaction checking, allergy alerts, and patient safety warnings</p>
            </Card>
        </div>
    );
};
