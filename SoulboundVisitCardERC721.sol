pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SoulboundVisitCardERC721 is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    constructor() ERC721("StudentVisitCard", "SVC") Ownable(msg.sender) {}

    function mintVisitCard(address studentAddress, string memory uri) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(studentAddress, tokenId);
        _setTokenURI(tokenId, uri);
    }

    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        require(from == address(0), "Soulbound: Token cannot be transferred!");
        return super._update(to, tokenId, auth);
    }
}