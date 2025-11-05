
import React from 'react';
import { LogoIcon } from './icons';

interface HeaderProps {
  account: string | null;
  connectWallet: () => void;
}

export const Header: React.FC<HeaderProps> = ({ account, connectWallet }) => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
      <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <LogoIcon className="h-8 w-8 text-indigo-400" />
          <h1 className="text-xl font-bold text-white tracking-tight">
            Blockchain File Notary
          </h1>
        </div>
        <button
          onClick={connectWallet}
          className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-900"
        >
          {account ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}` : 'Connect Wallet'}
        </button>
      </nav>
    </header>
  );
};
