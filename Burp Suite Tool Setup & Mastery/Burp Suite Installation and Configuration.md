# 01 — Burp Suite Installation and Configuration

## 1. Objective & Requirements

### 1.1 Objective

The objective of this document is to describe the installation and initial configuration of Burp Suite as part of the Web Application and API Penetration Testing project.

Burp Suite is an integrated platform used for testing web application security. It acts as an intercepting proxy between the browser and the target web application, allowing security testers to inspect, capture, modify, and forward HTTP/HTTPS requests and responses.

This setup establishes the testing environment required for subsequent activities, including:

- HTTP request and response analysis.
    
- Authentication and session testing.
    
- Input manipulation.
    
- Access control testing.
    
- Vulnerability identification and validation.
    

### 1.2 Requirements

|Component|Description|
|---|---|
|Burp Suite Community or Professional|Intercepting proxy and web security testing platform.|
|Kali Linux or Windows|Operating system used for the testing environment.|
|Web Browser|Burp's built-in browser or an external browser such as Firefox.|
|Target Application|DVWA or OWASP Juice Shop running in the local testing environment.|
|Network Connectivity|Communication between the browser, Burp Suite, and the target application.|

**Official Download:** [https://portswigger.net/burp/communitydownload](https://portswigger.net/burp/communitydownload)

**Official Documentation:** [https://portswigger.net/burp/documentation/desktop/getting-started](https://portswigger.net/burp/documentation/desktop/getting-started)

---

## 2. Installation and Initial Setup

### 2.1 Downloading Burp Suite

1. Visit the official PortSwigger download page.
    
2. Select Burp Suite Community Edition or Professional Edition.
    
3. Choose the appropriate installer for the operating system.
    
4. Download the installation package.
    

### 2.2 Installing Burp Suite on Windows

1. Run the downloaded installer.
    
2. Follow the installation wizard.
    
3. Select the installation directory.
    
4. Complete the installation process.
    
5. Launch Burp Suite.
    

### 2.3 Installing Burp Suite on Kali Linux

Burp Suite Community Edition is commonly available through Kali Linux.

To check whether Burp Suite is installed, execute:

```
burpsuite
```

If it is not installed, update the package repositories and install it:

```
sudo apt update
sudo apt install burpsuite -y
```

Launch Burp Suite:

```
burpsuite
```

### 2.4 Initial Configuration

After launching Burp Suite:

1. Select **Temporary project** for a quick testing session, or create a project file if persistent storage is required.
    
2. Select **Use Burp defaults**.
    
3. Click **Start Burp**.
    
4. Wait for the main Burp Suite interface to load.
    

**Screenshot:** `[Insert Screenshot: Burp Suite startup configuration and main dashboard]`

---

## 3. Proxy Listener Configuration

### 3.1 Understanding the Proxy Listener

Burp Proxy Listener is the local network endpoint that receives HTTP and HTTPS traffic from the browser.

The project uses the following configuration:

|Setting|Value|
|---|---|
|Interface|127.0.0.1|
|Port|6060|
|Protocol|HTTP|
|Status|Running|

The listener allows the browser to communicate with Burp Suite through a local proxy connection.

### 3.2 Configuring the Proxy Listener

1. Open Burp Suite.
    
2. Navigate to **Settings**.
    
3. Open **Tools → Proxy**.
    
4. Locate the Proxy Listeners section.
    
5. Verify that a listener is enabled.
    
6. Confirm the listening interface and port.
    

The configuration should look like:

```
Interface: 127.0.0.1
Port: 6060
Running: Yes
```

If a listener does not exist:

1. Click **Add**.
    
2. Select `127.0.0.1` as the interface.
    
3. Enter `6060` as the port.
    
4. Save the configuration.
    
5. Verify that the listener is running.
    

**Important:** Ensure that port 6060 is not already occupied by another application.

**Screenshot:** `[Insert Screenshot: Proxy Listener configuration showing 127.0.0.1:6060 and running status]`

---

## 4. Browser Proxy Configuration

### 4.1 Using Burp's Built-in Browser

Burp Suite provides an integrated browser that is preconfigured to work with Burp Proxy.

To launch it:

1. Open Burp Suite.
    
2. Navigate to **Proxy → Intercept**.
    
3. Click **Open Browser**.
    
4. A browser window will open with its traffic routed through Burp Proxy.
    

This is the simplest approach because it avoids manually configuring an external browser.

### 4.2 Configuring Firefox as an External Browser

To route Firefox traffic through Burp Suite:

1. Open Firefox.
    
2. Navigate to **Settings**.
    
3. Search for **Network Settings**.
    
4. Click **Settings**.
    
5. Select **Manual proxy configuration**.
    
6. Enter the following values:
    

|Field|Value|
|---|---|
|HTTP Proxy|127.0.0.1|
|Port|6060|
|HTTPS Proxy|127.0.0.1|
|Port|6060|
|Use this proxy server for all protocols|Enabled, if available|

7. Save the configuration.
    

**Note:** The browser proxy settings must match the interface and port configured in Burp's Proxy Listener.

### 4.3 Verifying Browser Connectivity

1. Return to Burp Suite.
    
2. Open **Proxy → Intercept**.
    
3. Ensure that interception is enabled.
    
4. Visit an authorized local target application from the configured browser.
    
5. Observe the intercepted HTTP request in Burp Suite.
    

If the request appears, the browser is successfully communicating through Burp Proxy.

**Screenshots:**

- `[Insert Screenshot: Firefox manual proxy configuration showing port 6060]`
    
- `[Insert Screenshot: Burp Proxy showing an intercepted HTTP request]`
    

---

## 5. CA Certificate Installation

### 5.1 Understanding Burp's CA Certificate

HTTPS traffic is encrypted using TLS. To inspect HTTPS traffic, Burp Suite performs TLS interception by acting as a proxy between the browser and the target server.

Burp generates certificates for intercepted HTTPS connections and signs them using its own Certificate Authority (CA).

The browser must trust Burp's CA certificate; otherwise, it will display certificate security warnings.

**Important:** Install Burp's CA certificate only in the dedicated testing browser or lab environment. Do not weaken certificate validation globally or install an untrusted certificate on systems where it is not required.

### 5.2 Exporting the CA Certificate

1. Ensure that Burp Suite is running.
    
2. Open the browser configured to use Burp Proxy at `127.0.0.1:6060`.
    
3. Navigate to:
    

```
http://burp
```

4. Open the CA Certificate download option.
    
5. Download the certificate to the local machine.
    

Alternatively, export the certificate from Burp's Proxy settings if required.

### 5.3 Installing the Certificate in Firefox

1. Open Firefox.
    
2. Navigate to **Settings → Privacy & Security**.
    
3. Scroll down to the **Certificates** section.
    
4. Click **View Certificates**.
    
5. Open the **Authorities** tab.
    
6. Click **Import**.
    
7. Select the downloaded Burp CA certificate.
    
8. Enable the option:
    

```
Trust this CA to identify websites.
```

9. Confirm the changes.
    

### 5.4 Verifying Certificate Installation

1. Keep Burp Suite running.
    
2. Ensure Firefox is configured to use the Burp Proxy Listener at `127.0.0.1:6060`.
    
3. Open an HTTPS website or an authorized HTTPS lab application.
    
4. Check that the page loads without certificate warnings.
    
5. Open Burp's HTTP history and verify that HTTPS requests and responses are visible.
    

**Screenshots:**

- `[Insert Screenshot: Burp CA certificate download page]`
    
- `[Insert Screenshot: Firefox Certificate Authorities import window]`
    
- `[Insert Screenshot: Successfully loaded HTTPS page and captured HTTPS traffic in Burp]`
    

---

## References

1. PortSwigger — Burp Suite Documentation: [https://portswigger.net/burp/documentation](https://portswigger.net/burp/documentation)
    
2. PortSwigger — Getting Started: [https://portswigger.net/burp/documentation/desktop/getting-started](https://portswigger.net/burp/documentation/desktop/getting-started)
    
3. PortSwigger — Proxy Tool: [https://portswigger.net/burp/documentation/desktop/tools/proxy](https://portswigger.net/burp/documentation/desktop/tools/proxy)
    
4. PortSwigger — Proxy Settings: [https://portswigger.net/burp/documentation/desktop/settings/tools/proxy](https://portswigger.net/burp/documentation/desktop/settings/tools/proxy)
    
5. Mozilla Firefox — Certificate Manager: [https://support.mozilla.org/en-US/kb/setting-certificate-authorities-firefox](https://support.mozilla.org/en-US/kb/setting-certificate-authorities-firefox)
    

---

## Document Status

|Item|Status|
|---|---|
|Installation and Initial Setup|Documented|
|Proxy Listener Configuration|Documented|
|Browser Proxy Configuration|Documented|
|CA Certificate Installation|Documented|
|Practical Verification|To be completed with project screenshots|

**Testing Environment:** Authorized local testing environment.

**Proxy Address:** `127.0.0.1:6060`

**Target Applications:** DVWA