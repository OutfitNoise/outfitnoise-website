# Deployment with Coolify and Railpack

Coolify gets the source code from GitHub, and Railpack builds and starts it. The repository contains no Dockerfile and no Compose file, and needs none. The website has no database and stores no files, so it needs no volume and no backup.

The names of menus are those of Coolify 4.5 to 4.7. Coolify marks Railpack as **Beta**. If a menu has another name in your version, see the [Coolify documentation](https://coolify.io/docs/applications/builds/railpack).

## 1. Create a resource

In your Coolify project, select **New Resource** and create an application from a Git repository. This is a resource of its own, next to the app OUTFITNOISE. Both know nothing of each other.

## 2. Select the repository

Select `outfitnoise-website`. For a private repository, use a GitHub App or a deploy key. A public repository needs only its address.

## 3. Select the branch

`main`.

## 4. Select Railpack

**Build pack**: Railpack. Later, the choice is under **General > Build pipeline > Build strategy**. The server needs Docker Buildx.

`railpack.json` sets one thing: the finished image starts from the newest `railpack-runtime`. Without it, Railpack uses the one from the day of its own release, and the security updates of Debian since then are missing.

## 5. Application type

**Output type**: **Web application**, later called **Site type: Dynamic**. Do not choose a static site: the contact form and the choice of the language need a server.

## 6. Root folder

**Base Directory**: `/`.

## 7. Install

Railpack reads `package.json` and `pnpm-lock.yaml`, and uses Node.js 24 and the version of pnpm that stand there. The command is:

```sh
pnpm install --frozen-lockfile
```

Leave **Install Command** empty. Enter the command only if the deployment log shows another package manager.

## 8. Build command

Leave it empty, or enter:

```sh
pnpm build
```

## 9. Start command

Leave it empty, or enter:

```sh
pnpm start
```

The server listens on `0.0.0.0` and on the port from `PORT`, or on 3000.

## 10. Port

**Ports Exposes**: `3000`. Do not map a port to the host. Only the proxy of Coolify must reach the website, see [the rate limiter](configuration.md#limits-of-the-rate-limiter).

## 11. Domain

Create a DNS record for the domain that leads to your server. In Coolify, open **Domains**, add the address with `https://`, and deploy again. Use one address and let the others redirect to it.

`NEXT_PUBLIC_SITE_URL` must be exactly this address. The contact form refuses messages from another one.

## 12. HTTPS

The proxy of Coolify gets a certificate from Let's Encrypt on its own. For that, the DNS record must be right and ports 80 and 443 open. The website sends its security headers itself.

## 13. Environment variables

Open **Environment Variables**:

| Variable                                                                           | Value                                           | Available              |
| ---------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------- |
| `NEXT_PUBLIC_SITE_URL`                                                             | `https://` and your domain, no slash at the end | Build time and runtime |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | From your mail provider                         | Runtime only           |
| `CONTACT_RECIPIENT`                                                                | Your address                                    | Runtime only           |

[configuration.md](configuration.md) describes all of them. Without the mail values, the website works, and the contact page leads to GitHub instead.

## 14. Build time and runtime

Values with `NEXT_PUBLIC_` become a fixed part of the pages during the build. After a change you must **build again**; a restart is not enough. All other values are read by the running server. After a change, **restart**.

Turn off **build time** for all mail values, so that they never get into an image or a build log. The build does not need them.

## 15. Mail password

Use an app password or an account that is only for this website. Enter it only in Coolify, and lock the variable: then nobody can read it there any more. It belongs in no file of this repository and not in GitHub.

## 16. Health check

Under **Healthcheck**, choose **HTTP**: method `GET`, scheme `http`, host `localhost`, port `3000`, path `/api/health`. It answers `{"status":"ok"}` with status 200. It says that the server runs. It does not check the mail server, because a mail problem must not take the website offline.

## 17. When a deployment starts

**Coolify does not wait for GitHub Actions.** With **Deploy on push**, it starts at the same moment as the CI run, even if that run fails later. Choose one of these ways:

**A. Protected branch (recommended).** Only checked code gets to `main`.

1. In GitHub, create a rule for `main`: changes only by pull request, required status check **Quality gate**, branch must be up to date, no exceptions for administrators.
2. In Coolify, choose **Advanced > Deployment > Auto deploy > Deploy on push**.

GitHub offers these rules for public repositories. Private ones need a paid plan.

**B. By hand.** Choose **Manual deployments only**. Wait until **Quality gate** is green, then select **Deploy**.

**C. A call after the CI run.** Choose **Manual deployments only**. A separate workflow of yours calls the [deploy webhook](https://coolify.io/docs/core/automation/deploy-webhooks) with `POST` after a successful run on `main`. The token needs only the permission `deploy` and belongs in the secrets of GitHub. This repository contains no such workflow.

## 18. Check a deployment

1. **Deployment Logs** show Railpack, `pnpm build` and no warning about `NEXT_PUBLIC_SITE_URL`.
2. `https://<your domain>/api/health` answers `{"status":"ok"}`.
3. `/` leads to `/en` or `/de`, depending on your browser.
4. `/sitemap.xml` contains your domain and not `localhost`.
5. A message from `/en/contact` arrives, and "Reply" goes to the address in the form.
6. `/en/imprint` and `/en/privacy` have no "To be completed" any more.

## 19. Security findings in Coolify

Coolify lists the known vulnerabilities of the image. What you can do depends on where the package comes from:

- **Packages of Debian**, such as `libc6` or `openssl`: deploy again. If the list stays the same, wait for a new `railpack-runtime`.
- **`tar` or `undici` below `/mise/installs/pnpm`**: raise `packageManager` in `package.json`.
- **`tar` below `/mise/installs/node`**: it belongs to npm, which comes with Node.js. The website never calls npm. A new Node.js brings the update.
- **Packages of the website**: `pnpm audit --prod` shows them.

## 20. Problems

| What you see                                            | Cause and solution                                                                                                                                  |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| The build stops: `NEXT_PUBLIC_…` is not valid           | Enter a complete address with `https://`                                                                                                            |
| Links or the sitemap contain `localhost`                | `NEXT_PUBLIC_SITE_URL` was not there at build time. Allow it at build time and build again                                                          |
| `ERR_PNPM_OUTDATED_LOCKFILE`                            | Run `pnpm install` on your computer and commit `pnpm-lock.yaml`                                                                                     |
| The build stops without an error, or with exit code 137 | The server has too little memory. Add memory or swap, or build on another server                                                                    |
| 502, or "No available server"                           | The port is not 3000, or the health check fails. Look at the logs of the application                                                                |
| The contact page says that the form is not available    | A mail value is missing or wrong. The log names the variable                                                                                        |
| Every message ends with an error                        | The log shows a code. `EAUTH`: user or password. `ECONNECTION`, `ETIMEDOUT`: host, port or firewall. `ETLS`: `SMTP_SECURE` does not fit to the port |
| Every message is refused at once                        | `NEXT_PUBLIC_SITE_URL` is not the address in the browser                                                                                            |

## 20. Go back

Open **Rollback**, select the last good deployment under **Available images**, and then **Roll back to this image**. How many images stay depends on **Image retention**.

There is no data that could be lost. An older image keeps its own `NEXT_PUBLIC_` values, but uses the current mail values. After that, take back the change in Git too, so that the next deployment does not bring the error again.
