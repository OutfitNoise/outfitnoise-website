# Configuration

The website needs no configuration to start. Without values it uses the addresses of the OUTFITNOISE repository, and the contact form is off.

Values are checked when they are used. A wrong public address stops the build. Wrong mail settings switch the contact form off and write the **names** of the wrong variables, never their values, to the log.

## Public addresses: build time

Next.js writes these values into the pages while it builds. Everybody can see them. After a change, build again.

| Variable                        | Purpose                                                                                                          | Required           | Example                                                     | Default                                                  | Sensitive |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------ | ----------------------------------------------------------- | -------------------------------------------------------- | --------- |
| `NEXT_PUBLIC_SITE_URL`          | Public address of this website, for canonical links, `sitemap.xml`, `robots.txt` and social images               | In production, yes | `https://www.example.org`                                   | `http://localhost:3000`, with a warning in the build log | No        |
| `NEXT_PUBLIC_GITHUB_URL`        | Repository of the app. Issue, license and release links come from it                                             | No                 | `https://github.com/OutfitNoise/OUTFITNOISE`                | The example                                              | No        |
| `NEXT_PUBLIC_DOCUMENTATION_URL` | Folder with the documentation of the app. The pages `getting-started/installation.md` and so on must be below it | No                 | `https://github.com/OutfitNoise/OUTFITNOISE/blob/main/docs` | The example                                              | No        |

In Coolify: **Environment Variables**, available at **build time and runtime**. The server also reads `NEXT_PUBLIC_SITE_URL` from the build when it checks where a contact message comes from.

## Contact form: runtime

The server reads these values while it runs. The build does not need them. After a change, restart the application.

| Variable                            | Purpose                                                   | Required                       | Example                             | Default | Sensitive |
| ----------------------------------- | --------------------------------------------------------- | ------------------------------ | ----------------------------------- | ------- | --------- |
| `SMTP_HOST`                         | Mail server                                               | For the form                   | `smtp.example.org`                  | none    | No        |
| `SMTP_PORT`                         | Port of the mail server                                   | No                             | `465`                               | `587`   | No        |
| `SMTP_SECURE`                       | `true`: TLS from the first byte. `false`: STARTTLS        | No                             | `true`                              | `false` | No        |
| `SMTP_USER`                         | User name. Only together with `SMTP_PASSWORD`             | If the mail server asks for it | `website@example.org`               | none    | Yes       |
| `SMTP_PASSWORD`                     | Password or app password                                  | If the mail server asks for it | none, never write it down here      | none    | **Yes**   |
| `SMTP_FROM`                         | Sender. The mail server must allow it                     | For the form                   | `OUTFITNOISE <website@example.org>` | none    | No        |
| `CONTACT_RECIPIENT`                 | One address that gets the messages. Visitors never see it | For the form                   | `owner@example.org`                 | none    | Personal  |
| `CONTACT_RATE_LIMIT_MAX`            | Messages per IP address within the window, 1 to 1000      | No                             | `3`                                 | `5`     | No        |
| `CONTACT_RATE_LIMIT_WINDOW_SECONDS` | Length of the window, 1 to 86400                          | No                             | `3600`                              | `900`   | No        |

In Coolify: **Environment Variables**, available at **runtime only**. Lock `SMTP_PASSWORD`.

`PORT` is the port of the server. Without it, 3000 is used. Coolify and Railpack set it when it is necessary.

### STARTTLS and TLS

| Kind                    | `SMTP_PORT` | `SMTP_SECURE` |
| ----------------------- | ----------- | ------------- |
| STARTTLS, the usual way | `587`       | `false`       |
| Implicit TLS            | `465`       | `true`        |

When a user name is set, the password is sent only over an encrypted connection. A mail server that offers no STARTTLS on port 587 is refused, and the visitor sees an error. Certificates are always checked.

### What happens to a message

1. The browser checks the fields, then the server checks them again with the same rules.
2. The server refuses requests from other websites, more than 32 kB, and filled honeypots.
3. It sends one mail as text and HTML. Sender and recipient come only from the configuration, the visitor is the `Reply-To`.
4. Nothing is stored. The log contains only an error code such as `EAUTH` when sending fails, no names, addresses or texts.

### Limits of the rate limiter

The counter and the protection against duplicates live in the memory of one process.

- A restart or a new deployment sets them back.
- With several instances, each one counts alone. The real limit is then the limit times the number of instances. Use one instance, or limit `/api/contact` in the proxy too.
- The IP address comes from the last entry of `X-Forwarded-For`, which the proxy in front of the website writes. If there is another proxy or CDN before that one, all its visitors share one counter. Without any proxy, the header can be forged. So do not open port 3000 to the internet.

## Details about the owner

`src/config/owner.ts` contains the details for **/imprint** and **/privacy**. They are not environment variables, because they are public text. While a required value is `null`, both pages show "To be completed", are not in the sitemap and tell search engines not to index them.

| Field                                        | For                                                                                     |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| `name`, `street`, `city`, `country`, `email` | Both pages, required                                                                    |
| `phone`, `vatId`                             | Legal notice, optional here. The law can require them                                   |
| `hosting`, `logDays`                         | Privacy policy: who hosts the server, and for how many days the proxy keeps access logs |
| `legalNotes`                                 | Privacy policy: legal bases, rights and supervisory authority, in English and German    |

The texts describe what the website technically does. They are no legal advice. Let somebody check both pages who knows the law of your country.

## Data in the browser

The website sets no cookies. After a visitor chooses a theme, the local storage contains `outfitnoise-theme`, for example `earth.light`. It is never sent to the server.
