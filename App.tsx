
import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { Status, NotaryInformation } from './types';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './constants';
import { Header } from './components/Header';
import { FileCard } from './components/FileCard';
import { calculateFileHash } from './utils/fileHasher';

declare global {
  interface Window {
    ethereum?: any;
  }
}

const App: React.FC = () => {
  const [account, setAccount] = useState<string | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [provider, setProvider] = useState<ethers.providers.Web3Provider | null>(null);
  
  const [notarizeStatus, setNotarizeStatus] = useState<Status>(Status.IDLE);
  const [notarizeMessage, setNotarizeMessage] = useState<string>('');
  
  const [verifyStatus, setVerifyStatus] = useState<Status>(Status.IDLE);
  const [verifyMessage, setVerifyMessage] = useState<string>('');
  const [verificationInfo, setVerificationInfo] = useState<NotaryInformation | null>(null);

  const connectWallet = useCallback(async () => {
    if (window.ethereum) {
      try {
        const web3Provider = new ethers.BrowserProvider(window.ethereum);
        await web3Provider.send('eth_requestAccounts', []);
        const web3Signer = await web3Provider.getSigner();
        const connectedAccount = web3Signer.address;
        setProvider(web3Provider);
        setSigner(web3Signer);
        setAccount(connectedAccount);
      } catch (error) {
        console.error("Error connecting wallet:", error);
        setNotarizeStatus(Status.ERROR);
        setNotarizeMessage('Failed to connect wallet. Please try again.');
      }
    } else {
      setNotarizeStatus(Status.ERROR);
      setNotarizeMessage('MetaMask is not installed. Please install it to use this app.');
    }
  }, []);
  
  useEffect(() => {
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setAccount(null);
        setSigner(null);
      } else {
        setAccount(accounts[0]);
        if(provider) {
            setSigner(provider.getSigner());
        }
      }
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
  }, [provider]);


  const handleNotarize = async (file: File) => {
    if (!signer) {
      setNotarizeStatus(Status.ERROR);
      setNotarizeMessage('Please connect your wallet first.');
      return;
    }

    setNotarizeStatus(Status.PENDING);
    setNotarizeMessage('Calculating file hash...');
    try {
      const fileHash = await calculateFileHash(file);
      setNotarizeMessage('Please confirm the transaction in your wallet...');
      
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.notarize(fileHash);
      setNotarizeMessage('Transaction sent. Waiting for confirmation...');
      
      await tx.wait();
      
      setNotarizeStatus(Status.SUCCESS);
      setNotarizeMessage(`File successfully notarized! Transaction hash: ${tx.hash}`);
    } catch (error: any) {
      console.error("Notarization error:", error);
      setNotarizeStatus(Status.ERROR);
      setNotarizeMessage(error.reason || error.message || 'An unknown error occurred during notarization.');
    }
  };

  const handleVerify = async (file: File) => {
    // A provider is sufficient for read-only calls
    const web3Provider = provider || new ethers.providers.Web3Provider(window.ethereum);
    if(!web3Provider) {
        setVerifyStatus(Status.ERROR);
        setVerifyMessage('Could not connect to Ethereum provider. Please install MetaMask.');
        return;
    }

    setVerifyStatus(Status.PENDING);
    setVerifyMessage('Calculating file hash...');
    setVerificationInfo(null);
    try {
      const fileHash = await calculateFileHash(file);
      setVerifyMessage('Checking the blockchain for the file hash...');

      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Provider);
      const result = await contract.verify(fileHash);
      console.log(result);
      const [owner, timestampBN] = result;
      
      if (owner === ethers.ZeroAddress) {
        setVerifyStatus(Status.ERROR);
        setVerifyMessage('This file has not been notarized on the blockchain.');
        setVerificationInfo(null);
      } else {
        const timestamp = Number(timestampBN);
        setVerificationInfo({ owner, timestamp });
        setVerifyStatus(Status.SUCCESS);
        setVerifyMessage('File verification successful.');
      }
    } catch (error: any) {
      console.error("Verification error:", error);
      setVerifyStatus(Status.ERROR);
      setVerifyMessage(error.reason || error.message || 'An unknown error occurred during verification.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header account={account} connectWallet={connectWallet} />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FileCard
            title="Notarize File"
            actionText="Notarize on Blockchain"
            onAction={handleNotarize}
            status={notarizeStatus}
            message={notarizeMessage}
            isWalletConnected={!!account}
            connectWallet={connectWallet}
          />
          <FileCard
            title="Verify File"
            actionText="Verify from Blockchain"
            onAction={handleVerify}
            status={verifyStatus}
            message={verifyMessage}
            verificationInfo={verificationInfo}
            isWalletConnected={true} // Verification doesn't require connected wallet, just provider
          />
        </div>
      </main>
    </div>
  );
};

export default App;
