# Support

Thanks for using Flisk Platform. This guide explains where to look first and what to include when you ask for help.

## Before you open an issue

- Check the README and the documentation in the `docs` folder for setup and configuration guidance.
- Search existing issues to see whether the same problem has already been reported.
- Try the latest version of the code on the `main` branch, and note the commit you tested.
- Remove secrets, tokens and personal data from logs, screenshots and configuration snippets before sharing them.

## What to include in a support request

- A short summary of what you expected to happen and what happened instead.
- Steps that reproduce the problem, starting from a clean checkout where possible.
- Your operating system, browser, Bun version and Node.js version if you use it.
- The exact error message and the relevant part of the log output.
- Whether the problem affects the web app, the worker, or a connected Flisk service.

## Common checks

- If dependencies fail to install, delete the local dependency folder, confirm your Bun version, and install again so the lockfile is used as written.
- If the local site does not load, confirm the development server is running and that no other process is using the same port.
- If a connected service does not respond, check that the service is enabled for your site and that the configuration values match the environment you are testing.
- If a build fails only in deployment, compare the environment variables and the Wrangler configuration with your local setup.

## Security and privacy

Please do not report security problems in a public issue. Follow the guidance in `SECURITY.md` instead. For privacy questions, see `PRIVACY.md`.
