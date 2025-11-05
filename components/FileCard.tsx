
import React, { useState, useRef, useCallback } from 'react';
import { Status, NotaryInformation } from '../types';
import { calculateFileHash } from '../utils/fileHasher';
import { UploadIcon, CheckCircleIcon, XCircleIcon, ClockIcon, InfoIcon } from './icons';

interface FileCardProps {
  title: string;
  actionText: string;
  onAction: (file: File) => void;
  status: Status;
  message: string;
  isWalletConnected: boolean;
  connectWallet?: () => void;
  verificationInfo?: NotaryInformation | null;
}

export const FileCard: React.FC<FileCardProps> = ({
  title,
  actionText,
  onAction,
  status,
  message,
  isWalletConnected,
  connectWallet,
  verificationInfo,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      setFileHash(null); // Reset hash while calculating
      const hash = await calculateFileHash(file);
      setFileHash(hash);
    }
  }, []);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  const handleActionClick = () => {
    if (selectedFile) {
      onAction(selectedFile);
    }
  };

  const renderStatus = () => {
    if (status === Status.IDLE && !message) return null;
    
    let icon;
    let colorClasses;

    switch (status) {
      case Status.PENDING:
        icon = <ClockIcon className="h-5 w-5 animate-spin" />;
        colorClasses = 'bg-yellow-900/50 text-yellow-300 border-yellow-700';
        break;
      case Status.SUCCESS:
        icon = <CheckCircleIcon className="h-5 w-5" />;
        colorClasses = 'bg-green-900/50 text-green-300 border-green-700';
        break;
      case Status.ERROR:
        icon = <XCircleIcon className="h-5 w-5" />;
        colorClasses = 'bg-red-900/50 text-red-300 border-red-700';
        break;
      default:
        icon = <InfoIcon className="h-5 w-5" />;
        colorClasses = 'bg-blue-900/50 text-blue-300 border-blue-700';
    }

    return (
      <div className={`mt-4 p-3 rounded-lg border flex items-start space-x-3 text-sm ${colorClasses}`}>
        <div className="flex-shrink-0">{icon}</div>
        <p className="break-words">{message}</p>
      </div>
    );
  };

  const renderVerificationInfo = () => {
    if (!verificationInfo) return null;
    return (
        <div className="mt-4 p-3 rounded-lg border bg-gray-700/50 border-gray-600 text-sm space-y-2">
            <h4 className="font-semibold text-white">Notarization Details</h4>
            <p><span className="font-medium text-gray-400">Owner:</span> <code className="text-indigo-300 break-all">{verificationInfo.owner}</code></p>
            <p><span className="font-medium text-gray-400">Timestamp:</span> <span className="text-indigo-300">{new Date(verificationInfo.timestamp * 1000).toLocaleString()}</span></p>
        </div>
    );
  }

  return (
    <div className="bg-gray-800/60 rounded-xl shadow-lg p-6 border border-gray-700 flex flex-col h-full">
      <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
      
      <div 
        className={`flex-grow flex flex-col justify-center items-center border-2 border-dashed rounded-lg p-6 transition-colors duration-300 ${isDragging ? 'border-indigo-400 bg-gray-700/50' : 'border-gray-600 hover:border-gray-500'}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={(e) => handleFileChange(e.target.files)} 
        />
        <UploadIcon className="h-12 w-12 text-gray-500 mb-2" />
        <p className="text-gray-400">
          {selectedFile ? 'Select another file or ' : 'Drag & drop a file here, or '}
          <span className="font-semibold text-indigo-400">browse</span>
        </p>
      </div>

      {selectedFile && (
        <div className="mt-4 text-sm bg-gray-900/50 p-3 rounded-lg border border-gray-700">
          <p className="truncate font-medium text-white">{selectedFile.name}</p>
          {fileHash ? (
            <p className="text-gray-400 break-all">
              <span className="font-semibold">SHA-256:</span> <code>{fileHash}</code>
            </p>
          ) : (
            <p className="text-gray-400">Calculating hash...</p>
          )}
        </div>
      )}

      <div className="mt-auto pt-6">
        {isWalletConnected ? (
          <button
            onClick={handleActionClick}
            disabled={!selectedFile || !fileHash || status === Status.PENDING}
            className="w-full bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-indigo-500 transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-900"
          >
            {status === Status.PENDING ? 'Processing...' : actionText}
          </button>
        ) : connectWallet && (
          <button
            onClick={connectWallet}
            className="w-full bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-gray-500 transition-colors duration-300"
          >
            Connect Wallet to {actionText.split(' ')[0]}
          </button>
        )}
        {renderStatus()}
        {renderVerificationInfo()}
      </div>
    </div>
  );
};
