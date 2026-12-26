import { GITHUB_URL } from "./site";

/** The short form of docs/getting-started/installation.md in the repository of the app. */
export const INSTALL_COMMANDS = `git clone ${GITHUB_URL}.git
cd ${GITHUB_URL.split("/").at(-1)}
sh scripts/setup.sh \\
  --image ghcr.io/outfitnoise/outfitnoise:<version> \\
  --url https://clothes.example.org
docker compose up -d --wait`;
