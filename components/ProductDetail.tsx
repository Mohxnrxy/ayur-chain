



import React, { useEffect } from 'react';
import FarmerIcon from './icons/FarmerIcon';
import TesterIcon from './icons/TesterIcon';
import QualityCheckIcon from './icons/QualityCheckIcon';
import TraceabilityIcon from './icons/TraceabilityIcon';
import { useTranslation } from '../contexts/LanguageContext';

// Since we are loading Leaflet via a script tag, we need to declare L for TypeScript
declare const L: any;

interface ProductDetailProps {
    product: any;
    onBack: () => void;
}

const DetailCard: React.FC<{icon: React.ReactNode, title: string, children: React.ReactNode}> = ({icon, title, children}) => (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center gap-4 mb-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gray-700 border border-gray-600 flex items-center justify-center text-teal-300">
                {icon}
            </div>
            <h3 className="text-xl font-bold text-white">{title}</h3>
        </div>
        <div className="space-y-2 text-gray-300 text-sm">{children}</div>
    </div>
);

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onBack }) => {
    const { t } = useTranslation();
    const { farmerRecord, testerRecord } = product;
    const mapId = `map-${product.id}`;

    useEffect(() => {
        if (farmerRecord.farmGps) {
            const { lat, lng } = farmerRecord.farmGps;
            // Check if map is already initialized
            const container = L.DomUtil.get(mapId);
            if(container != null){
                // @ts-ignore
                container._leaflet_id = null;
            }

            const map = L.map(mapId, {
                center: [lat, lng],
                zoom: 13,
                zoomControl: false,
                dragging: false,
                scrollWheelZoom: false,
                touchZoom: false,
                doubleClickZoom: false,
            });

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            L.marker([lat, lng]).addTo(map);

            return () => {
                map.remove();
            };
        }
    }, [product, mapId, farmerRecord.farmGps]);

    const isApproved = testerRecord.status === 'Approved';

    return (
        <div className="w-full max-w-4xl bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300 relative animate-fade-in">
             <button onClick={onBack} className="absolute top-4 left-4 text-teal-400 hover:text-teal-300 flex items-center transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                {t('back')}
            </button>
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white">{product.herbName}</h2>
                <p className="text-gray-400 font-mono text-sm mt-1">{product.batchId}</p>
            </div>

            <div className="max-w-2xl mx-auto">
                <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-gray-100 flex items-center justify-center gap-3"><TraceabilityIcon/> {t('traceabilityLog')}</h3>
                    <DetailCard icon={<FarmerIcon/>} title={t('harvestDetails')}>
                        <p><strong>{t('farmerLabel')}:</strong> {farmerRecord.farmerName}</p>
                        <p><strong>{t('namedLocation')}:</strong> {farmerRecord.farmLocation}</p>
                        <p><strong>{t('harvestDateLabel')}:</strong> {farmerRecord.herbData.harvestDate}</p>
                        <div className="mt-2">
                             <p className="mb-1 font-semibold">{t('harvestGpsLocation')}:</p>
                             <div id={mapId} style={{ height: '200px' }} className="w-full rounded-lg border border-gray-600 z-0"></div>
                        </div>
                    </DetailCard>
                     <DetailCard icon={<TesterIcon/>} title={t('qualityAssurance')}>
                        <p><strong>{t('testerIdLabel')}:</strong> {testerRecord.testerId}</p>
                        <p><strong>{t('dateTestedLabel')}:</strong> {new Date(testerRecord.testDate).toLocaleDateString()}</p>
                        <p><strong>{t('statusLabel')}:</strong> <span className={`font-bold ${isApproved ? 'text-green-400' : 'text-red-400'}`}>{t(testerRecord.status.toLowerCase())}</span></p>
                    </DetailCard>
                     <DetailCard icon={<QualityCheckIcon/>} title={t('labReportTitle')}>
                        <p><strong>{t('moistureLevel')}:</strong> {testerRecord.labReport.moisture}%</p>
                        <p><strong>{t('pesticideLevels')}:</strong> {testerRecord.labReport.pesticideLevels} ppm</p>
                        <p className="text-xs text-gray-400 mt-2"><em>{t('noteLabel')}: {testerRecord.validationNotes}</em></p>
                    </DetailCard>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;