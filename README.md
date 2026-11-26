# NovaBackup

An archive of my earlier experiments and learning projects, kept in one place. Each folder is a separate project in its own language and stack. Most are prototypes rather than finished products.

## Projects

| Folder | What it is | Stack |
| --- | --- | --- |
| [`true-vote/`](true-vote) | TrueVote: a voting web app prototype with face, OTP and passkey sign-in | React, Vite |
| [`server/`](server) | Authentication and cloud-storage backend: email/password, OTP, passkeys (WebAuthn), Google and GitHub OAuth, file uploads, M-Pesa experiments | Node.js, Express |
| [`admin/`](admin) | Admin dashboard for the voting app | React, Vite, Tailwind, Firebase |
| [`gui/`](gui) | Desktop app with login, dashboard and notes views | C++, Qt |
| [`x11/`](x11) | Desktop experiments: a Qt/QML calculator, a document manager (DocuPro), Go and Python scripts | C++, Qt, Go, Python |
| [`n/`](n) | Terminal games (maze, racing, 3D) and a calculator | C++ |
| [`CalculatorPro_2026/`](CalculatorPro_2026) | Desktop calculator with a modern UI | Python, Tkinter |
| [`kenya-cloud/`](kenya-cloud) | Static site hosting experiment | HTML |

## Notes

- These projects are kept for reference and are **not maintained**.
- Local database files (`*.db`, `*.sqlite`) are excluded from the repository because they can contain user records and secrets. Each project creates its own database on first run.
- Config values such as Firebase keys are development settings. Replace them with your own before running anything.

## Author

[John Munga (novasec-spec)](https://github.com/novasec-spec)
