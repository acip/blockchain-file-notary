// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title FileNotary
 * @dev A smart contract for notarizing document hashes on the blockchain
 * @notice This contract allows users to prove the existence of a document at a specific time
 */
contract FileNotary {
    
    // Structure to store notarization information
    struct NotaryRecord {
        address owner;      // Address of the person who notarized the file
        uint256 timestamp;  // Block timestamp when the file was notarized
    }
    
    // Mapping from file hash to its notarization record
    mapping(bytes32 => NotaryRecord) private notarizedFiles;
    
    // Event emitted when a file is notarized
    event FileNotarized(
        bytes32 indexed fileHash,
        address indexed owner,
        uint256 timestamp
    );
    
    /**
     * @dev Notarizes a file by storing its hash on the blockchain
     * @param fileHash The SHA-256 hash of the file to be notarized
     * @notice This function will revert if the file hash has already been notarized
     */
    function notarize(bytes32 fileHash) external {
        require(fileHash != bytes32(0), "Invalid file hash");
        require(notarizedFiles[fileHash].owner == address(0), "File hash already notarized");
        
        // Store the notarization record
        notarizedFiles[fileHash] = NotaryRecord({
            owner: msg.sender,
            timestamp: block.timestamp
        });
        
        // Emit the event
        emit FileNotarized(fileHash, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Verifies if a file has been notarized and returns its information
     * @param fileHash The SHA-256 hash of the file to verify
     * @return owner The address of the person who notarized the file (address(0) if not notarized)
     * @return timestamp The timestamp when the file was notarized (0 if not notarized)
     */
    function verify(bytes32 fileHash) external view returns (address owner, uint256 timestamp) {
        NotaryRecord memory record = notarizedFiles[fileHash];
        return (record.owner, record.timestamp);
    }
}
