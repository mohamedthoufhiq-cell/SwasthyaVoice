# Build status

Source, Docker setup, environment example, pitch PDF source, demo script and test checklist are included.

Important validation note: the authoring environment could not complete `npm install` because the package registry connection timed out. Consequently, a production Vite build and Docker image build have not been verified in this environment. The project is configured for a Node 20 build and should be checked with the commands in README.md before final submission. Do not claim a successful build until `npm run build` and `docker compose up --build` pass on a machine with registry access.
