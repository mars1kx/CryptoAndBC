NFT Smart Contracts Assignment


1. Contracts Overview
SoulboundVisitCardERC721.sol: An ERC-721 token representing a student visit card. Transfer functions are overridden to make it Soulbound (cannot be transferred after minting).
GameCharacterCollectionERC1155.sol: An ERC-1155 collection of 10 game characters demonstrating batch minting and transfers.

2. Deployment Instructions
Open Remix IDE.
Create two files and paste the provided code.
Go to "Solidity Compiler" and compile using version 0.8.20.
Go to "Deploy & Run Transactions", select "Injected Provider - MetaMask" (ensure you are on the Sepolia Testnet).
Deploy SoulboundVisitCardERC721 first, then GameCharacterCollectionERC1155.

3. How to Mint and Test
Soulbound Token (ERC-721):
Call the mintVisitCard function.
Provide the student's wallet address and the IPFS URI for the JSON metadata.
Proof of Soulbound: If the student calls transferFrom to send it to another wallet, the transaction will revert with the message: "Soulbound: Token cannot be transferred!".
Game Characters (ERC-1155):
Call mintBatch function.
Inputs used:
ids: [1,2,3,4,5,6,7,8,9,10]
amounts: [1,1,1,1,1,1,1,1,1,1]
data: 0x00
To transfer to a student, call safeBatchTransferFrom specifying the IDs to send.

4. Metadata Structure & Storage
Metadata is stored off-chain using IPFS (via Pinata).
ERC-721: Uses a single JSON file uploaded to IPFS containing name, description, image, and attributes (Student Name, Course).
ERC-1155: Uses a folder uploaded to IPFS containing files 1.json to 10.json. The base URI in the contract is set to ipfs://<FOLDER_CID>/{id}.json.

5. Proof of Functionality (Transaction Hashes on Sepolia)
ERC-721 Mint TX: 0x5f304985f7d63b97c3b048f20e2c405a59c4324f932efd0421e9ed2238eda235
![alt text](telegram-cloud-photo-size-2-5208670250939914162-y.jpg)
ERC-1155 Batch Mint TX: 0x3f6fc0219bd0c525480586785a75ddc7832f651eb39c6b87fd56e9d886a8d0ed
![alt text](telegram-cloud-document-2-5208670250479948403.jpg)
ERC-1155 Transfer TX: 0x1db2d7dd2ecb64d1a70bd14c69cd2dba8426bd6bd4a0c8eb6bc253e0114a9321
![alt text](telegram-cloud-photo-size-2-5208670250939914176-y.jpg)