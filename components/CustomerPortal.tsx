
import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import QrCodeIcon from './icons/QrCodeIcon';
import { useTranslation } from '../contexts/LanguageContext';

interface CustomerPortalProps {
    onSelectProduct: (product: any) => void;
    onBack: () => void;
}

const MOCK_PRODUCT_LOOKUP: { [key: string]: any } = {
  'BATCH123': {
    id: 1,
    herbName: "Organic Lavender",
    batchId: "BATCH123",
    farmerRecord: {
      farmerId: "FARMER-F1D5",
      farmerName: "John Appleseed",
      farmLocation: "Sunny Vale, CA",
      farmGps: { lat: 34.0522, lng: -118.2437 },
      herbData: {
        name: "Lavender",
        harvestDate: "2023-07-15",
      },
    },
    testerRecord: {
        testerId: "TESTER-T1C4",
        testDate: "2023-07-18",
        status: "Approved",
        labReport: {
            moisture: 11.2,
            pesticideLevels: 0.03,
        },
        validationNotes: "All values within acceptable limits."
    },
  }
};


const CustomerPortal: React.FC<CustomerPortalProps> = ({ onSelectProduct, onBack }) => {
    const { t } = useTranslation();
    const [batchId, setBatchId] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    
    useEffect(() => {
        if (isScannerOpen) {
            // Use the core Html5Qrcode library for more control
            const scanner = new Html5Qrcode('qr-reader-container');
            scannerRef.current = scanner;

            const onScanSuccess = (decodedText: string) => {
                if(scannerRef.current?.isScanning) {
                    scannerRef.current.stop();
                }
                setIsScannerOpen(false);
                try {
                    const product = JSON.parse(decodedText);
                    if (product && product.batchId && product.farmerRecord && product.testerRecord) {
                         onSelectProduct(product);
                    } else {
                        throw new Error("Invalid QR code format.");
                    }
                } catch (e) {
                     setError(t('errorInvalidQRCodeFormat'));
                }
            };

            const onScanFailure = (scanError: any) => {
                // This callback is called frequently when no QR is found.
                // We ignore it to prevent showing unhelpful errors to the user.
                // Our UI provides persistent guidance instead.
            };

            scanner.start(
                { facingMode: "environment" }, 
                { fps: 10, qrbox: { width: 250, height: 250 } }, 
                onScanSuccess, 
                onScanFailure
            ).catch(err => {
                console.error("Camera start failed:", err);
                setError(t('errorCameraStartFailed'));
                setIsScannerOpen(false);
            });
        }
        
        return () => {
            if (scannerRef.current && scannerRef.current.isScanning) {
                scannerRef.current.stop().catch(err => console.error("Failed to stop scanner on cleanup:", err));
            }
        };

    }, [isScannerOpen, onSelectProduct, t]);


    const handleFindProduct = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const product = MOCK_PRODUCT_LOOKUP[batchId.toUpperCase()];
        if (product) {
            onSelectProduct(product);
        } else {
            setError(t('errorBatchIdNotFound'));
        }
    };
    
    const handleScanQrCode = () => {
        setError(null);
        setIsScannerOpen(true);
    }

    if (isScannerOpen) {
        return (
             <div className="w-full max-w-lg bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300 relative animate-fade-in">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-100">{t('scanQRCodeTitle')}</h2>
                    <p className="text-gray-400 mt-1">{t('scanQRCodeSubtitle')}</p>
                </div>
                <div className="w-full rounded-lg overflow-hidden border-2 border-gray-600 bg-black relative" style={{ paddingTop: '75%' /* 4:3 aspect ratio */ }}>
                     <div id="qr-reader-container" className="absolute top-0 left-0 w-full h-full"></div>
                </div>
                <button 
                    onClick={() => setIsScannerOpen(false)}
                    className="w-full mt-6 py-3 px-6 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700"
                >
                    {t('back')}
                </button>
            </div>
        )
    }

    return (
        <div className="w-full max-w-lg bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300 relative animate-fade-in">
            <button onClick={onBack} className="absolute top-4 left-4 text-teal-400 hover:text-teal-300 flex items-center transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                {t('back')}
            </button>
            <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-100">{t('findYourProductTitle')}</h2>
                <p className="text-gray-400 mt-2 mb-8">{t('findYourProductSubtitle')}</p>
            </div>

            <form onSubmit={handleFindProduct} className="space-y-4">
                 <div>
                    <label htmlFor="batchId" className="sr-only">{t('batchIdLabel')}</label>
                    <input
                        id="batchId"
                        type="text"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        placeholder={t('enterBatchIdPlaceholder')}
                        required
                        className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400"
                    />
                </div>
                <button type="submit" className="w-full py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75">
                    {t('findProduct')}
                </button>
            </form>
             {error && <p className="text-red-400 text-center mt-4 bg-red-500/10 p-3 rounded-lg">{error}</p>}

            <div className="flex items-center my-6">
                <div className="flex-grow border-t border-gray-600"></div>
                <span className="flex-shrink mx-4 text-gray-400">{t('or')}</span>
                <div className="flex-grow border-t border-gray-600"></div>
            </div>

            <button 
                onClick={handleScanQrCode}
                className="w-full py-3 px-6 bg-gray-700/50 border border-gray-600 text-teal-300 font-semibold rounded-lg shadow-md hover:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 flex items-center justify-center gap-2"
            >
                <QrCodeIcon />
                {t('scanQRCode')}
            </button>
        </div>
    );
};

export default CustomerPortal;