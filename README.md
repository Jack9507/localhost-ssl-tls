# Localhost TLS & SSH Key Notes

This repository contains notes and commands used while creating a self-signed TLS certificate for localhost and using SSH keys to connect to a server. It collects the essential steps from the `Process` file and links to the SSH flowchart.

## Overview
- Purpose: Document how to create a self-signed certificate for `localhost` and summarize when/why a CSR is needed.
- Also documents SSH key usage flow (see flowchart).

## Prerequisites
- OpenSSL installed and available on your PATH
- Basic command-line experience (PowerShell, Bash)

## TLS: Create a self-signed certificate (summary)
1. Create a server private key:

```powershell
openssl genrsa -out localhost.key 2048
```

2. Create a certificate configuration file (e.g. `cert.conf`).

3. (Optional) Generate a CSR if you plan to have a CA sign your cert:

```powershell
openssl req -new -key localhost.key -out localhost.csr -config csr.conf
```

4. Create a self-signed certificate using the private key and your config:

```powershell
openssl req -x509 -new -key localhost.key -out localhost.crt -days 365 -config cert.conf
```

5. Verify the generated certificate:

```powershell
openssl x509 -in localhost.crt -text -noout
```

## FAQ / Notes
- What is a self-signed certificate?
  - A certificate where Issuer == Subject. The certificate is signed with its own private key; no external CA involved.

- When is a CSR required?
  - A CSR is used when a Certificate Authority (CA) is expected to sign your public key. The CSR contains your public key and identity info (CN, SAN, org, etc.) but never the private key.
  - Typical cases where CSR is required:
    - Using Let's Encrypt
    - Buying a certificate from a public CA (DigiCert, GlobalSign, etc.)
    - Enterprise PKI or cloud-managed cert services
  - Flow: Private Key → CSR → CA → Signed Certificate

- Quick: SSH vs TLS:
  - `ssh-keygen` creates key pairs for SSH authentication (OpenSSH format) used directly by the SSH protocol. `openssl` creates X.509 keys/certificates and CSRs (PEM/PKCS#12) used by TLS/HTTPS; browsers and TLS stacks expect X.509 certificates, so use OpenSSL (or a CA) for web/server TLS certificates.

- What is OpenSSL?
  - OpenSSL is an open-source toolkit and library that implements SSL/TLS protocols and provides command-line tools for generating keys, CSRs, and X.509 certificates—the standard utility for creating and managing TLS artifacts used by web servers and browsers.

## SSH Keys (summary)
- Use SSH key pairs (private/public) for passwordless, secure authentication.
- Common steps:
  1. Generate a key pair with `ssh-keygen` on your client.
  2. Copy the public key (`id_rsa.pub` / `id_*.pub`) to the server's `~/.ssh/authorized_keys`.
  3. Ensure correct permissions on the server (`700` for `~/.ssh`, `600` for `authorized_keys`).
  4. Connect with `ssh -i /path/to/private user@host` or configure `~/.ssh/config`.

See the flowchart for a visual step-through: ![SSH using keys](ssh-using-keys.png)
 
## POC: Node.js HTTPS server using the generated certificate

These steps demonstrate how to run a Node.js HTTPS server using the `localhost.key` and `localhost.crt` you created.

1. Place `localhost.key` and `localhost.crt` in your project root (or update paths in the example below).

2. Example `server.js` (minimal HTTPS server using https and fs in nodejs):

3. Install fs and run the server:

```powershell
npm install fs
node server.js
```

4. Quick testing notes:
- Use `https://localhost:4433` in your browser to access the POC server.

- **Certificate warning:** Browsers will display a "Connection not verified" warning because the certificate is self-signed and not issued by a trusted Certificate Authority. Most browsers (including Chrome) check the OS Trusted Root store. You must import `localhost.crt` into your OS certificate store (see step 5) for the browser to trust it.

5. Trust the certificate for local development (Windows):
- Open `certmgr.msc` → `Trusted Root Certification Authorities` → `Certificates` → Import `localhost.crt`.
- Restart your browser after importing so it trusts the cert for `https://localhost`.

6. Quick testing notes:
- Use `https://localhost:4433` in your browser to access the POC server.
- For quick debugging only (not recommended for normal use), you can bypass Node client verification by setting `NODE_TLS_REJECT_UNAUTHORIZED=0` before running a Node client. Do NOT use this in production.


