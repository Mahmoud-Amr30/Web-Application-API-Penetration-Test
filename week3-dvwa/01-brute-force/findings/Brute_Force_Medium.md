# Brute Force — Medium Security

| Attribute | Detail |
|---|---|
| **Finding ID** | BF-MEDIUM-01 |
| **Severity** | **High** in production; **Medium** in the isolated lab |
| **Affected endpoint** | `http://127.0.0.1:8080/vulnerabilities/brute/` |
| **Security level** | `Medium` |
| **Vulnerability class** | Authentication weakness — stateless throttling bypassed via concurrency |
| **Status** | Confirmed |
| **Test date** | 2026-11-15 |
| **Test type** | Authorized local lab assessment |
| **Tooling** | Burp Suite Proxy, Repeater, Intruder (Cluster Bomb) |
| **Outcome** | Valid credentials recovered at Request `#15` for `admin` (`password`) |

## Summary

DVWA at Security Level `Medium` introduces input escaping (`stripslashes` and `mysqli_real_escape_string`), suppresses verbose SQL error messages, and adds a fixed `sleep(2)` call in the failed-authentication branch. While these changes mitigate basic SQL injection and slow down purely serial, single-threaded scripts, they do not enforce stateful rate limiting. Using Burp Intruder in **Cluster Bomb** mode with multi-threaded concurrency and two runtime wordlists (`http_default_users.txt` and `http_default_pass.txt`), the valid credential pair `admin` / `password` was recovered at Request `#15` with a response length of `4749 bytes` against a failed baseline of `4711–4712 bytes`.

## Severity

**Production severity: High.** Relying on a per-request `sleep(2)` without shared failure counters, account lockout, or MFA allows an attacker using concurrent requests to compromise privileged accounts (`admin`) while also risking worker-thread exhaustion (denial of service).

**Lab severity: Medium.** The `Medium` level raises friction against single-threaded tools compared to `Low`, but remains fully exploitable in the isolated lab environment.

## Affected Endpoint

| Property | Value |
|---|---|
| URL | `http://127.0.0.1:8080/vulnerabilities/brute/` |
| Method | `GET` |
| Parameters | `username`, `password`, `Login` |
| Session | DVWA session cookie (`PHPSESSID`) |
| Success response | `200 OK` (`4749 bytes`) with `Welcome to the password protected area admin` |
| Failure response | `200 OK` (`4711–4712 bytes`) with `Username and/or password incorrect.` |

## Description

### What the Medium level implements

The server-side code in `login.php` applies:

```php
$user = stripslashes( $_GET[ 'username' ] );$user = mysqli_real_escape_string( $GLOBALS["___mysqli_ston"], $user );
...
} else {
    sleep( 2 );
    $html .= "<pre><br />Username and/or password incorrect.</pre>";
}