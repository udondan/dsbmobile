# Security

## Reporting a vulnerability

Please report vulnerabilities privately through
[GitHub security advisories](https://github.com/udondan/dsbmobile/security/advisories/new),
not in a public issue.

## Scope

dsbmobile is an unofficial SDK, CLI and MCP server for DSBmobile. It only
reads: it has no function that changes anything on DSBmobile.

Credentials:

- The CLI and the MCP server read the DSBmobile username and password from the
  environment variables `DSB_USERNAME` and `DSB_PASSWORD`. The SDK takes them
  as arguments and reads no environment variables. Nothing is written to disk.
- To sign in, the client sends the username and password as query parameters
  of a GET request to `https://mobileapi.dsbcontrol.de/authid`. The token it
  gets back is kept in memory for the lifetime of the client and sent as query
  parameter with each later request.
- The requests carry the User-Agent of the Android app of DSBmobile.
- In the Docker MCP Toolkit, the credentials are secrets of Docker Desktop that
  the gateway passes to the container as environment variables.

Network:

- The API calls go to `https://mobileapi.dsbcontrol.de` only.
- For substitution plans, the client then downloads each plan page from the URL
  that the API returns for it. It does not check the host or scheme of these
  URLs, and it does not send the credentials or the token to them.

Untrusted text:

- Plan pages, news and document titles come from the school and from
  DSBmobile. The CLI prints them as JSON, and the MCP server returns them as
  tool results without marking them as untrusted. An MCP client should treat
  them as data, not as instructions.
- Plan pages are parsed with regular expressions. No HTML is rendered and no
  script is run.

The MCP server talks to its client over stdio only and opens no port. All four
tools are marked read-only. The Docker image runs as the non-root user with ID
1000.

## Verifying releases

The npm package is published with npm provenance:

```sh
npm audit signatures
```

The Docker image `udondan/dsbmobile` is signed with cosign, keyless through
GitHub OIDC, by the publish workflow of this repository. A release run signs
with the release tag in the identity; a run started by hand from `main` to
finish a release signs with `refs/heads/main`:

```sh
cosign verify udondan/dsbmobile:latest \
  --certificate-identity-regexp '^https://github\.com/udondan/dsbmobile/\.github/workflows/publish\.yml@refs/(tags/v|heads/main$)' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```
