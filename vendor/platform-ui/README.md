# Platform UI

This package is maintained with the Finance Simulator frontend and vendored at the same version in the other frontend repositories. Each app declares a local file dependency so its Git checkout and Docker build contain everything needed to resolve the package. Update the source package, copy the updated package into each adopting repo, and regenerate the lockfiles together.

The AI components take a mode, browser availability, deployment policy, and an app-defined payload. The app owns authentication, consented requests, its own rules, and rendering results. Runtime settings include public deployment metadata only. API keys are entered for a single approved run and should never be written into runtime config or browser storage.
