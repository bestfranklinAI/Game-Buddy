import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../store/useStore';
import { saveAsset, getAssetUrl, deleteAsset } from '../../utils/db';
import { Upload, Trash2, Check } from 'lucide-react';
import pikachuUrl from '../../assets/images/pikachu.svg';

const DEFAULT_OBJECTS = [
  { id: 'pikachu', name: 'objects.pikachu', icon: '⚡', image: pikachuUrl },
  { id: 'apple', name: 'objects.apple', icon: '🍎' },
  { id: 'spider', name: 'objects.spider', icon: '🕷️' },
  { id: 'star', name: 'objects.star', icon: '⭐' }
];

export const ObjectSelector: React.FC = () => {
  const { t } = useTranslation();
  const { selectedObjectId, setSelectedObjectId, customObjects, addCustomObject, removeCustomObject } = useStore();
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    // Load preview URLs for custom objects
    const loadPreviews = async () => {
      const urls: Record<string, string> = {};
      for (const obj of customObjects) {
        const url = await getAssetUrl(obj.id);
        if (url) urls[obj.id] = url;
      }
      setPreviewUrls(urls);
    };
    loadPreviews();
  }, [customObjects]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const id = `custom-${crypto.getRandomValues(new Uint32Array(3)).join("-")}`;
    
    // Convert SVG to PNG for better compatibility with p5.js
    if (file.type === 'image/svg+xml') {
      try {
        const pngBlob = await convertSvgToPng(file);
        await saveAsset(id, pngBlob);
      } catch (err) {
        console.error('Failed to convert SVG:', err);
        return;
      }
    } else {
      await saveAsset(id, file);
    }
    
    addCustomObject({
      id,
      name: file.name,
      type: 'image'
    });
    
    setSelectedObjectId(id);
  };

  // Convert SVG file to PNG blob for p5.js compatibility
  const convertSvgToPng = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          // Use a reasonable size for the converted image
          const size = 256;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          ctx.drawImage(img, 0, 0, size, size);
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to convert to PNG'));
            }
          }, 'image/png');
        };
        img.onerror = () => reject(new Error('Failed to load SVG'));
        img.src = reader.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleDeleteCustom = async (id: string) => {
    await deleteAsset(id);
    removeCustomObject(id);
    if (selectedObjectId === id) {
      setSelectedObjectId('apple');
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-700">{t('settings.targetObject')}</h3>
      
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 md:gap-4">
        {/* Default Objects */}
        {DEFAULT_OBJECTS.map((obj) => (
          <button
            key={obj.id}
            aria-label={t(obj.name)}
            onClick={() => setSelectedObjectId(obj.id)}
            className={`relative p-2 md:p-4 rounded-2xl border-2 md:border-4 transition-all flex items-center justify-center aspect-square ${
              selectedObjectId === obj.id 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-100 hover:border-gray-200'
            }`}
          >
            {obj.image ? (
              <img src={obj.image} alt={t(obj.name)} className="w-8 h-8 md:w-12 md:h-12 object-contain" />
            ) : (
              <span className="text-2xl md:text-4xl">{obj.icon}</span>
            )}
            {selectedObjectId === obj.id && (
              <div className="absolute -top-1 -right-1 md:-top-2 md:-right-2 bg-blue-500 text-white rounded-full p-0.5 md:p-1">
                <Check className="w-3 h-3 md:w-4 md:h-4" />
              </div>
            )}
          </button>
        ))}

        {/* Custom Objects */}
        {customObjects.map((obj) => (
          <div key={obj.id} className="relative group">
            <button
              onClick={() => setSelectedObjectId(obj.id)}
              className={`w-full aspect-square p-1 md:p-2 rounded-2xl border-2 md:border-4 transition-all overflow-hidden ${
                selectedObjectId === obj.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-100 hover:border-gray-200'
              }`}
            >
              {previewUrls[obj.id] ? (
                <img src={previewUrls[obj.id]} alt={obj.name} className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full bg-gray-100 animate-pulse" />
              )}
              
              {selectedObjectId === obj.id && (
                <div className="absolute -top-1 -right-1 md:-top-2 md:-right-2 bg-blue-500 text-white rounded-full p-0.5 md:p-1">
                  <Check className="w-3 h-3 md:w-4 md:h-4" />
                </div>
              )}
            </button>
            
            <button
              aria-label={t('settings.remove')+' '+obj.name}
              onClick={() => handleDeleteCustom(obj.id)}
              className="absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 bg-red-500 text-white rounded-full p-1 md:p-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity shadow-lg"
            >
              <Trash2 className="w-3 h-3 md:w-4 md:h-4" />
            </button>
          </div>
        ))}

        {/* Upload Button */}
        <label className="cursor-pointer aspect-square flex flex-col items-center justify-center border-2 md:border-4 border-dashed border-gray-200 rounded-2xl hover:border-blue-400 hover:bg-blue-50 transition-all">
          <Upload className="text-gray-400 w-5 h-5 md:w-6 md:h-6" />
          <span className="text-[10px] md:text-xs text-gray-400 mt-1">{t('settings.upload')}</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
        </label>
      </div>
    </div>
  );
};
