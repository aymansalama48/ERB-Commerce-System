import React from 'react';

interface ChipLoaderProps {
    visible: boolean;
    pageName?: string;
}

const ChipLoader: React.FC<ChipLoaderProps> = ({ visible, pageName }) => {
    if (!visible) return null;

    return (
        <div className="d-flex flex-column justify-content-center align-items-center w-100" style={{ minHeight: '150px' }}>
            {/* الدائرة اللي بتلف (Bootstrap Spinner) */}
            <div className="spinner-border text-primary" role="status"></div>            {/* الكلمة تحتها مباشرة */}
            <span className="mt-3 fw-bold text-dark" style={{ fontSize: '1.1rem' }}>
                جاري تحميل {pageName || 'البيانات'}...
            </span>
        </div>
    );
};

export default ChipLoader;
