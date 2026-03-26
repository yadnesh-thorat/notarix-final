// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Notarix {
    mapping(string => string) public documents;

    function addDocument(string memory docId, string memory hash) public {
        documents[docId] = hash;
    }

    function verifyDocument(string memory docId, string memory hash) public view returns (bool) {
        return keccak256(bytes(documents[docId])) == keccak256(bytes(hash));
    }
}
