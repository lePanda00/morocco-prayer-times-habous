# Security Policy

This is a zero-dependency, offline calculation library: it makes no
network calls, reads no files and handles no credentials. The attack
surface is therefore limited to untrusted input values (dates,
coordinates, city names), which are validated and return `null`
instead of throwing.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Instead,
use GitHub's private vulnerability reporting on this repository
(Security tab → "Report a vulnerability") once enabled, or contact
the maintainer through their GitHub profile.

You can expect an acknowledgement within a few days. Fixes are
released as patch versions with a note in CHANGELOG.md.

## Supported versions

Only the latest release receives security fixes.
