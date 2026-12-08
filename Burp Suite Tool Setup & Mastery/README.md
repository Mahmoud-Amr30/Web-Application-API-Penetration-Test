# Burp Suite Tool Setup & Mastery

## Overview

This directory documents the installation, configuration, and practical setup of **Burp Suite** as part of the Web Application & API Penetration Testing project.

The objective is to establish a working interception proxy environment that allows the team to capture, inspect, modify, and analyze HTTP/HTTPS traffic during web application security assessments.

## Contents

| File / Directory | Description |
|---|---|
| `01_Burp_Suite_Installation_and_Configuration.md` | Complete guide covering Burp Suite installation and configuration. |
| `01-Installation-and-Configuration/screenshots/` | Screenshots documenting the actual installation and configuration process. |

## Topics Covered

- Burp Suite installation on Kali Linux.
- Initial project setup and configuration.
- Proxy Listener configuration.
- Firefox proxy configuration.
- Burp Suite CA Certificate installation.
- HTTP and HTTPS traffic interception.
- Verification of successful proxy configuration.

## Proxy Configuration

The following configuration was used during the setup:

| Setting | Value |
|---|---|
| Interface | `127.0.0.1` |
| Proxy Port | `6060` |
| HTTP Proxy | `127.0.0.1:6060` |
| HTTPS Proxy | `127.0.0.1:6060` |

## Screenshots

The screenshots directory contains practical evidence of the configuration process, including:

1. Burp Suite initial setup.
2. Proxy Listener configuration.
3. Firefox proxy settings.
4. HTTP traffic interception.
5. Burp CA Certificate download.
6. CA Certificate installation.
7. HTTPS traffic interception verification.

## Project Context

This setup is part of the Web Application & API Penetration Testing project and provides the foundation for testing applications such as:

- Damn Vulnerable Web Application (DVWA).
- OWASP Juice Shop.

Burp Suite will be used throughout the project to intercept and analyze application traffic, identify security weaknesses, and validate potential vulnerabilities.

## Documentation

For detailed installation instructions and configuration steps, refer to:

[`01_Burp_Suite_Installation_and_Configuration.md`](./01_Burp_Suite_Installation_and_Configuration.md)

---

**Status:** Completed

**Tool:** Burp Suite

**Environment:** Kali Linux
