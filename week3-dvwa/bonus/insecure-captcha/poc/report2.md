



Insecure CAPTCHA Vulnerability Assessment

Target Application: Damn Vulnerable Web Application (DVWA)
Vulnerability: Insecure CAPTCHA
Testing Environment: Kali Linux – VMware
## Testing Tools: Burp Suite, Mozilla Firefox
Target URL: http://127.0.0.1/vulnerabilities/captcha/
## Tested Security Levels: Low, Medium, High

## Introduction:

The purpose of this assessment is to test the Insecure CAPTCHA vulnerability in
Damn Vulnerable Web Application (DVWA).
The testing focused on evaluating how the application validates CAPTCHA
responses during password change operations.
Burp Suite was used to intercept and modify HTTP requests to identify whether the
CAPTCHA verification mechanism could be bypassed.
The vulnerability was tested at three security levels: Low, Medium, and High.

Vulnerability description:

Insecure CAPTCHA occurs when an application does not properly validate
CAPTCHA responses on the server side.
If  CAPTCHA  verification  can  be  bypassed  by  modifying  HTTP  requests  or
manipulating  client-controlled  parameters,  an  attacker  may  perform  restricted
actions without completing the CAPTCHA challenge.
In this assessment, the password change functionality was tested to determine
whether CAPTCHA verification could be bypassed.

Testing methodology:

The following steps were performed during the assessment: 1.
Opened the DVWA application in the browser.
- Navigated to the Insecure CAPTCHA vulnerability page.
- Configured the required security level.
- Used Burp Suite to intercept the password change request.
- Sent the captured request to Burp Repeater.
- Modified request parameters and headers according to the application’s source
code.
- Analyzed the HTTP responses to determine whether the CAPTCHA verification
was successfully bypassed.
- Repeated the testing process at Low, Medium, and High security levels.




1-low level:
At the Low security level, the application allowed the password change process to
be divided into two steps.
The first step performed CAPTCHA verification, while the second step updated the
password without performing CAPTCHA verification again.
By modifying the HTTP request and changing the step parameter to step=2, it was
possible to bypass the CAPTCHA verification.
The server returned the message “Password Changed.”, confirming that the
password was successfully updated without completing the CAPTCHA challenge.

2-medium level:
At the Medium security level, the application introduced an additional hidden
parameter named passed_captcha.
The application checked this parameter during the second step of the password
change process.
However, the server trusted the client-controlled parameter without independently
verifying the original CAPTCHA response.
By modifying the HTTP request and setting passed_captcha=true, the CAPTCHA
verification was bypassed successfully.
The server returned “Password Changed.”, confirming the successful password
change.

3-high level:
At the High security level, the application used Google reCAPTCHA verification.
However, the source code contained an alternative condition that accepted a
hardcoded CAPTCHA response value when combined with a specific User-Agent
header.
By modifying the HTTP request and setting the User-Agent header to
“reCAPTCHA” and the g-recaptcha-response parameter to “hidd3n_valu3”, the
CAPTCHA verification was bypassed.
The server returned “Password Changed.”, confirming that the password change
operation succeeded without completing the actual CAPTCHA challenge.


## Impact:
The vulnerability allows users to bypass CAPTCHA verification during password
change operations.
Potential impacts include:
- Unauthorized password change attempts without completing CAPTCHA
verification.
- Reduced protection against automated attacks.
- Increased risk of abuse of sensitive application functionality.
- Weakening of the application’s overall security controls.





## Remediation:
The following security improvements are recommended:
- Perform CAPTCHA verification entirely on the server side.
- Never trust client-controlled parameters such as hidden form fields.
- Remove hardcoded CAPTCHA bypass values from the source code.
- Never rely on the User-Agent header as an authentication or verification
mechanism.
- Ensure that every password change request requires valid CAPTCHA
verification.
- Use secure and updated CAPTCHA verification mechanisms.
- Implement proper server-side validation before executing sensitive operations.

## Conclusion:
The assessment successfully identified an Insecure CAPTCHA vulnerability in
DVWA at Low, Medium, and High security levels.
Testing demonstrated that CAPTCHA verification could be bypassed through HTTP
request manipulation and weaknesses in the server-side validation logic.
The findings highlight the importance of implementing secure server-side
CAPTCHA verification and avoiding trust in client-controlled values. Proper
remediation is necessary to prevent unauthorized actions and improve
application security.


























## Evidence:


































































