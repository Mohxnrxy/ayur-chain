import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { useTranslation } from '../contexts/LanguageContext';

interface TesterDashboardProps {
  onLogout: () => void;
}

// Mock data store
const MOCK_FARMER_DATA: { [key: string]: any } = {
  "BATCH123": {
    farmerId: "FARMER-F1D5",
    farmerName: "John Appleseed",
    farmLocation: "Sunny Vale, CA",
    farmGps: { lat: 34.0522, lng: -118.2437 },
    herbData: {
      name: "Lavender",
      harvestDate: "2023-07-15",
    },
  }
};

// Validation thresholds
const VALIDATION_THRESHOLDS = {
    moisture: 12.0, // Maximum allowed moisture percentage
    pesticide: 0.05, // Maximum allowed pesticide level in ppm
};

const TesterDashboard: React.FC<TesterDashboardProps> = ({ onLogout }) => {
  const { t } = useTranslation();
  const [stage, setStage] = useState<'idle' | 'fetched' | 'complete'>('idle');
  const [batchId, setBatchId] = useState('');
  const [fetchedData, setFetchedData] = useState<any | null>(null);
  const [testData, setTestData] = useState({ 
    testerId: '', 
    dateTested: new Date().toISOString().split('T')[0],
    moisture: '',
    pesticideLevels: '' 
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  useEffect(() => {
    if (stage === 'complete' && result) {
      const fullProductData = {
        id: Date.now(),
        herbName: `Organic ${result.farmerRecord.herbData.name}`,
        batchId: result.batchId,
        farmerRecord: result.farmerRecord,
        testerRecord: result.testerRecord,
      };
      QRCode.toCanvas(document.getElementById('qr-canvas'), JSON.stringify(fullProductData), { width: 256, errorCorrectionLevel: 'H' }, (err) => {
        if (err) console.error("QR Code generation failed:", err);
      });
    }
  }, [stage, result]);


  const handleFetchBatch = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const data = MOCK_FARMER_DATA[batchId.toUpperCase()];
    if (data) {
      setFetchedData(data);
      setStage('fetched');
    } else {
      setError(t('errorBatchIdNotFound'));
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTestData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError(null);

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const moistureValue = parseFloat(testData.moisture);
      const pesticideValue = parseFloat(testData.pesticideLevels);

      if (isNaN(moistureValue) || isNaN(pesticideValue)) {
          throw new Error(t('errorInvalidLabValues'));
      }

      const isMoistureValid = moistureValue <= VALIDATION_THRESHOLDS.moisture;
      const isPesticideValid = pesticideValue <= VALIDATION_THRESHOLDS.pesticide;
      
      const finalStatus = isMoistureValid && isPesticideValid ? 'Approved' : 'Rejected';

      let validationNotes = [];
      if (!isMoistureValid) {
          validationNotes.push(t('validationNoteMoisture', { moistureValue, max: VALIDATION_THRESHOLDS.moisture }));
      }
      if (!isPesticideValid) {
          validationNotes.push(t('validationNotePesticide', { pesticideValue, max: VALIDATION_THRESHOLDS.pesticide }));
      }

      const testRecord = {
          testerId: testData.testerId,
          testDate: testData.dateTested,
          labReport: {
              moisture: moistureValue,
              pesticideLevels: pesticideValue
          },
          status: finalStatus,
          validationNotes: validationNotes.length > 0 ? validationNotes.join(' ') : t('validationNoteAllGood')
      };
      
      const finalRecord = {
        batchId: batchId.toUpperCase(),
        farmerRecord: fetchedData,
        testerRecord: testRecord
      };

      setResult(finalRecord);
      setStage('complete');

    } catch (err: any) {
      setError(err.message || t('errorUnexpected'));
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleReset = () => {
    setStage('idle');
    setBatchId('');
    setFetchedData(null);
    setTestData({ testerId: '', dateTested: new Date().toISOString().split('T')[0], moisture: '', pesticideLevels: '' });
    setError(null);
    setResult(null);
  }

  const handleDownloadQR = () => {
    const canvas = document.getElementById('qr-canvas') as HTMLCanvasElement;
    if (canvas && result) {
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `QR_${result.batchId}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };
  
  const renderIdleState = () => (
    <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-4">{t('enterBatchIdTitle')}</h3>
        <p className="text-gray-400 mb-6">{t('enterBatchIdSubtitle')}</p>
        <form onSubmit={handleFetchBatch} className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <input 
            type="text" 
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            placeholder={t('batchIdPlaceholder')}
            required
            className="w-full sm:w-80 px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
          <button type="submit" className="w-full sm:w-auto py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75">{t('fetchBatchData')}</button>
        </form>
        {error && <p className="text-red-400 mt-4">{error}</p>}
    </div>
  );

  const renderFetchedState = () => (
    <form onSubmit={handleSubmit}>
        <div className="p-6 bg-gray-700/30 rounded-lg border border-gray-600 mb-6">
            <h3 className="text-xl font-bold text-white mb-4">{t('batchDetailsFromFarmer')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-gray-300">
                <p><strong className="font-semibold text-gray-100">{t('batchIdLabel')}:</strong> {batchId.toUpperCase()}</p>
                <p><strong className="font-semibold text-gray-100">{t('herbLabel')}:</strong> {fetchedData.herbData.name}</p>
                <p><strong className="font-semibold text-gray-100">{t('farmerLabel')}:</strong> {fetchedData.farmerName}</p>
                <p><strong className="font-semibold text-gray-100">{t('locationLabel')}:</strong> {fetchedData.farmLocation}</p>
                <p><strong className="font-semibold text-gray-100">{t('harvestDateLabel')}:</strong> {fetchedData.herbData.harvestDate}</p>
            </div>
        </div>
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label htmlFor="testerId" className="block text-sm font-medium text-gray-300 mb-2">{t('testerIdLabel')}</label>
                    <input id="testerId" name="testerId" type="text" placeholder={t('testerIdPlaceholder')} required value={testData.testerId} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                </div>
                 <div>
                    <label htmlFor="dateTested" className="block text-sm font-medium text-gray-300 mb-2">{t('dateTestedLabel')}</label>
                    <input id="dateTested" name="dateTested" type="date" required value={testData.dateTested} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                 </div>
            </div>
            <div className="p-4 bg-gray-700/20 rounded-lg border border-gray-600">
                <h3 className="text-lg font-semibold text-gray-200 mb-4">{t('labReportTitle')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="moisture" className="block text-sm font-medium text-gray-300 mb-2">{t('moistureLabel')}</label>
                        <input id="moisture" name="moisture" type="number" step="0.1" placeholder={t('moisturePlaceholder', { max: VALIDATION_THRESHOLDS.moisture })} required value={testData.moisture} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                    </div>
                    <div>
                        <label htmlFor="pesticideLevels" className="block text-sm font-medium text-gray-300 mb-2">{t('pesticideLabel')}</label>
                        <input id="pesticideLevels" name="pesticideLevels" type="number" step="0.01" placeholder={t('pesticidePlaceholder', { max: VALIDATION_THRESHOLDS.pesticide })} required value={testData.pesticideLevels} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                    </div>
                </div>
            </div>
        </div>
         {error && <p className="text-red-400 text-center bg-red-500/10 p-3 mt-6 rounded-lg">{error}</p>}
        <button type="submit" disabled={isLoading} className="w-full mt-8 py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center">
            {isLoading ? ( <> <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 S0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> {t('validatingAndGeneratingQR')} </> ) : t('submitAndGenerateQR')}
        </button>
    </form>
  );
  
  const renderCompleteState = () => (
     <div className="text-center p-8 bg-gray-700/50 rounded-lg border border-teal-500">
        <h3 className="text-2xl font-bold text-white mb-2">{t('submissionComplete')}</h3>
        <p className="text-lg text-gray-300 mb-6">{t('printQRCode')}</p>
        
        <div className="bg-white p-4 inline-block rounded-lg shadow-lg">
           <canvas id="qr-canvas"></canvas>
        </div>
        
        <div className="text-left bg-gray-900/50 rounded-lg p-4 my-6 space-y-3">
            <p className="text-gray-300"><strong className="text-white">{t('finalStatus')}:</strong> <span className={`font-bold ${result.testerRecord.status === 'Approved' ? 'text-green-400' : 'text-red-400'}`}>{t(result.testerRecord.status.toLowerCase())}</span></p>
             <p className="text-gray-400 text-sm">{result.testerRecord.validationNotes}</p>
        </div>
        
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
             <button
              onClick={handleDownloadQR}
              className="w-full sm:w-auto py-2 px-6 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-75 transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              {t('downloadQR')}
            </button>
            <button
              onClick={handleReset}
              className="w-full sm:w-auto py-2 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200"
            >
              {t('testAnotherBatch')}
            </button>
        </div>
    </div>
  );

  return (
    <div className="w-full max-w-2xl bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300 relative">
      <button onClick={onLogout} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors" aria-label={t('logout')}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </button>
      <h2 className="text-3xl font-bold text-gray-100 mb-6 text-center">{t('testerDashboardTitle')}</h2>
      
      {stage === 'idle' && renderIdleState()}
      {stage === 'fetched' && renderFetchedState()}
      {stage === 'complete' && renderCompleteState()}
    </div>
  );
};

export default TesterDashboard;