import React, { useState } from 'react';
import { Button } from '../Button';
import { Icon } from '../Icon';

interface InsertImageModalProps {
  onClose: () => void;
  onAdd: (url: string, alt: string, credit: string) => void;
}

export const InsertImageModal = ({ onClose, onAdd }: InsertImageModalProps) => {
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [credit, setCredit] = useState('');
  const [previewError, setPreviewError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onAdd(url.trim(), alt.trim(), credit.trim());
      setUrl('');
      setAlt('');
      setCredit('');
      setPreviewError(false);
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    setPreviewError(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Insert Image</h2>
          <Button
            onClick={onClose}
            className="!border-0 !bg-transparent hover:!bg-gray-100"
          >
            <Icon>✕</Icon>
          </Button>
        </div>
        {url.trim() && (
          <div className="mb-4">
            <div className="relative w-full h-48 bg-gray-100 rounded border border-gray-300 overflow-hidden">
              {!previewError ? (
                <img
                  src={url.trim()}
                  alt="Preview"
                  className="w-full h-full object-contain"
                  onError={() => {
                    setPreviewError(true);
                  }}
                  onLoad={() => {
                    setPreviewError(false);
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs text-center p-2">
                  <div>
                    <p>Image not found</p>
                    <p className="text-[10px] mt-1 break-all">{url.trim()}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image URL *
            </label>
            <input
              type="url"
              value={url}
              onChange={handleUrlChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com/image.jpg"
              required
              autoFocus
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alt Text
            </label>
            <input
              type="text"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Description of the image"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image Credit
            </label>
            <input
              type="text"
              value={credit}
              onChange={(e) => setCredit(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Photo credit or source"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              onClick={onClose}
              className="!border border-gray-300 !bg-white hover:!bg-gray-100"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="!border-0 !bg-blue-600 hover:!bg-blue-700 text-white"
            >
              Insert Image
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

