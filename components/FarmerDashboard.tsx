import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { useTranslation } from '../contexts/LanguageContext';

// Since we are loading Leaflet via a script tag, we need to declare L for TypeScript
declare const L: any;

interface FarmerDashboardProps {
  onLogout: () => void;
}

// Mock configuration for validation
const HARVEST_SEASON = { startMonth: 3, endMonth: 9 }; // April to October (0-indexed months)

// Helper to convert file to base64
const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
});

const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ onLogout }) => {
  const { t, language } = useTranslation();
  const [formData, setFormData] = useState({
    farmerId: '',
    farmerName: '',
    locationName: '',
    herbName: '',
    harvestDate: '',
  });
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [herbImage, setHerbImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{json: string; batchId: string} | null>(null);

  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    // Initialize map
    const map = L.map('farmer-map').setView([51.505, -0.09], 3); // Default view
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    mapRef.current = map;

    const marker = L.marker([51.505, -0.09], { draggable: true }).addTo(map);
    marker.on('dragend', (event: any) => {
        const newCoords = event.target.getLatLng();
        setCoordinates({ lat: newCoords.lat, lng: newCoords.lng });
    });
    markerRef.current = marker;

    return () => {
        map.remove();
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setHerbImage(e.target.files[0]);
    }
  };

  const handleGetLocation = () => {
    setIsFetchingLocation(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const coords = { lat: latitude, lng: longitude };
        setCoordinates(coords);
        mapRef.current.setView(coords, 13);
        markerRef.current.setLatLng(coords);
        setIsFetchingLocation(false);
      },
      (err) => {
        setError(t('errorCouldNotGetLocation', { message: err.message }));
        setIsFetchingLocation(false);
      }
    );
  };

  const validateHarvestDate = (dateStr: string): boolean => {
      const date = new Date(dateStr);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Compare dates only
      if (date > today) return false; // Cannot be a future date

      const month = date.getMonth();
      return month >= HARVEST_SEASON.startMonth && month <= HARVEST_SEASON.endMonth;
  };

  const validateHerbImage = async (imageFile: File, herbName: string): Promise<{isMatch: boolean; confidence: number}> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const base64Data = await toBase64(imageFile);

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
            parts: [
                { text: t('geminiImagePrompt', { herbName }) },
                { inlineData: { mimeType: imageFile.type, data: base64Data } }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    isMatch: { type: Type.BOOLEAN, description: t('geminiIsMatchDesc') },
                    confidence: { type: Type.NUMBER, description: t('geminiConfidenceDesc') }
                },
                required: ["isMatch", "confidence"]
            },
            systemInstruction: t('geminiSystemInstruction', { lang: language })
        }
    });

    const jsonResponse = JSON.parse(response.text);
    return jsonResponse;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!herbImage) {
      setError(t('errorPleaseUploadImage'));
      return;
    }
    if (!coordinates) {
      setError(t('errorPleaseSetLocation'));
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // 1. Validate Herb Image vs. Name
      const imageValidation = await validateHerbImage(herbImage, formData.herbName);
      if (!imageValidation.isMatch || imageValidation.confidence < 0.75) {
        throw new Error(t('errorImageValidationFailed', { confidence: (imageValidation.confidence * 100).toFixed(0), herbName: formData.herbName }));
      }

      // 2. Verify harvest date
      if (!validateHarvestDate(formData.harvestDate)) {
        throw new Error(t('errorInvalidHarvestDate'));
      }
      
      const batchId = `BATCH-${formData.farmerId.slice(-4).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const blockchainRecord = {
          transactionId: `TX-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          batchId: batchId,
          timestamp: new Date().toISOString(),
          farmerId: formData.farmerId,
          farmerName: formData.farmerName,
          farmLocation: formData.locationName,
          farmGps: {
            lat: coordinates.lat.toFixed(6),
            lng: coordinates.lng.toFixed(6),
          },
          herbData: {
              name: formData.herbName,
              harvestDate: formData.harvestDate,
          },
          validationData: {
              imageConfidence: imageValidation.confidence,
              dateSeasonCheck: "PASSED",
          },
      };

      setResult({
        json: JSON.stringify(blockchainRecord, null, 2),
        batchId: batchId,
      });

    } catch (err: any) {
      setError(err.message || t('errorUnexpected'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setFormData({ farmerId: '', farmerName: '', locationName: '', herbName: '', harvestDate: '' });
    setCoordinates(null);
    setHerbImage(null);
    const fileInput = document.getElementById('herbImage') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
    mapRef.current.setView([51.505, -0.09], 3);
    markerRef.current.setLatLng([51.505, -0.09]);
  }

  return (
    <div className="w-full max-w-4xl bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 transform transition-all duration-300 relative">
      <button onClick={onLogout} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors" aria-label={t('logout')}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </button>
      <h2 className="text-3xl font-bold text-gray-100 mb-6 text-center">{t('farmerDashboardTitle')}</h2>

      {result ? (
        <div className="text-center p-8 bg-gray-700/50 rounded-lg border border-teal-500">
            <h3 className="text-2xl font-bold text-white mb-2">{t('verificationSuccessful')}</h3>
            <p className="text-lg text-gray-300 mb-4">{t('detailsSubmitted')}</p>
            <div className="bg-gray-900 rounded-lg p-4 text-center my-4">
              <p className="text-gray-400 text-sm uppercase tracking-wider">{t('generatedBatchId')}</p>
              <p className="text-2xl font-mono font-bold text-teal-400 select-all mt-1">{result.batchId}</p>
            </div>
            <p className="text-gray-300 mb-2 mt-6">{t('blockchainReadyJson')}</p>
            <pre className="text-left text-sm bg-gray-900 rounded-md p-4 overflow-x-auto text-teal-300 select-all">{result.json}</pre>
            <button
              onClick={handleReset}
              className="mt-8 py-2 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200"
            >
              {t('submitAnotherHarvest')}
            </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="farmerId" className="block text-sm font-medium text-gray-300 mb-2">{t('farmerIdLabel')}</label>
                    <input id="farmerId" name="farmerId" type="text" placeholder={t('farmerIdPlaceholder')} required value={formData.farmerId} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                </div>
                <div>
                    <label htmlFor="farmerName" className="block text-sm font-medium text-gray-300 mb-2">{t('farmerNameLabel')}</label>
                    <input id="farmerName" name="farmerName" type="text" placeholder={t('farmerNamePlaceholder')} required value={formData.farmerName} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                </div>
                 <div>
                    <label htmlFor="herbName" className="block text-sm font-medium text-gray-300 mb-2">{t('herbNameLabel')}</label>
                    <input id="herbName" name="herbName" type="text" placeholder={t('herbNamePlaceholder')} required value={formData.herbName} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                </div>
                 <div>
                    <label htmlFor="harvestDate" className="block text-sm font-medium text-gray-300 mb-2">{t('harvestDateLabel')}</label>
                    <input id="harvestDate" name="harvestDate" type="date" required value={formData.harvestDate} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
                 </div>
            </div>
            
            <div className="space-y-4 p-4 bg-gray-700/20 rounded-lg border border-gray-600">
              <h3 className="text-lg font-semibold text-gray-200">{t('locationSectionTitle')}</h3>
              <div>
                  <input id="locationName" name="locationName" type="text" placeholder={t('locationNamePlaceholder')} required value={formData.locationName} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
              <div>
                <div id="farmer-map" style={{ height: '250px' }} className="w-full rounded-lg border border-gray-600 z-0"></div>
                <div className="flex justify-between items-center mt-2">
                   <p className="text-sm text-gray-400">
                      {coordinates ? t('latLngDisplay', { lat: coordinates.lat.toFixed(4), lng: coordinates.lng.toFixed(4) }) : t('dragPinOrUseLocation')}
                   </p>
                  <button type="button" onClick={handleGetLocation} disabled={isFetchingLocation} className="py-2 px-4 text-sm bg-teal-500/80 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 disabled:bg-gray-600 flex items-center">
                      {isFetchingLocation && <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                      {t('getCurrentLocation')}
                  </button>
                </div>
              </div>
            </div>

            <div>
                <label htmlFor="herbImage" className="block text-sm font-medium text-gray-300 mb-2">{t('herbImageLabel')}</label>
                <input id="herbImage" name="herbImage" type="file" accept="image/*" required onChange={handleImageChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-teal-500/20 file:text-teal-300 hover:file:bg-teal-500/30" />
            </div>

          {error && <p className="text-red-400 text-center bg-red-500/10 p-3 rounded-lg">{error}</p>}
          <div>
            <button type="submit" disabled={isLoading} className="w-full mt-4 py-3 px-6 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center">
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  {t('validating')}
                </>
              ) : t('validateAndSubmit')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default FarmerDashboard;