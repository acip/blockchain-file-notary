
import { ethers } from 'ethers';

export enum Status {
  IDLE = 'IDLE',
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface NotaryInformation {
  owner: string;
  timestamp: number;
}
