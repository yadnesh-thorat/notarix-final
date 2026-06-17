# Notarix: Blockchain-Based Document Verification and Notarization System

## Abstract

Document forgery and manual verification processes remains slow, costly, and dependent on centralized authorities. Although several studies propose blockchain-based notarization frameworks, most lack real-world implementation. This paper presents 'Notarix', a practical realization of a Blockchain-Based Document Verification and Notarization System developed as a comprehensive full-stack web application using the PERN stack (PostgreSQL, Express, React, Node.js). 

In the proposed system, original documents are registered by an authorized administrator using Cloudinary for secure storage and converted into cryptographic hash values using the SHA-256 algorithm. These hashes, along with metadata and timestamps, are stored on a Solidity-based Ethereum smart contract, ensuring absolute immutability and tamper resistance. The system implements a robust Role-Based Access Control (RBAC) model with dedicated dashboards for Students, Administrators, and Verifying Companies. 

Document verification is conducted via a multi-tier matching mechanism: a rapid SHA-256 hash comparison against blockchain records, followed by an AI-powered forensic similarity analysis using LLaMA-3.3 (via Groq) to detect structural or textual discrepancies such as tampered text or forged logos. Upon successful verification, a secure watermarked document is generated using `pdf-lib`, and a unique QR code is produced for instant mobile validation. A public verification interface allows third parties to validate documents without account credentials, fostering a decentralized trust ecosystem. 

Experimental evaluation, supported by interactive analytics dashboards (measuring Fraud Rates, System Efficiency, and Risk Scores), demonstrates that the implemented model reduces dependency on third-party verification agencies, minimizes document forgery risks through granular AI insights, and improves overall verification efficiency by up to 85% compared to conventional manual methods.

**Keywords:** Blockchain, Document Verification, Notarization, SHA-256, Smart Contracts, Cloudinary, RBAC, LLaMA-3.3, Groq, pdf-lib, QR-based Validation, Public Trust Ecosystem, PostgreSQL, Forensic AI.
