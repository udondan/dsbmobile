# DSBmobile CLI and MCP server

Access [DSBmobile](https://www.dsbmobile.de), the platform many German schools use for substitution plans (Vertretungspläne), timetables, news and documents, from the command line or from AI assistants via the [Model Context Protocol](https://modelcontextprotocol.io).

> Unofficial community project. Not affiliated with, endorsed or authorized by heinekingmedia GmbH.

The image contains the `dsbmobile` CLI. Without arguments, it starts the MCP server over stdio. No Node.js installation is needed.

- Source and full documentation (German): [github.com/udondan/dsbmobile](https://github.com/udondan/dsbmobile)
- npm package with the CLI, MCP server and SDK: [@udondan/dsbmobile](https://www.npmjs.com/package/@udondan/dsbmobile)
- [MCP Registry](https://registry.modelcontextprotocol.io/): `io.github.udondan/dsbmobile`

## Configuration

| Variable       | Required | Description                                                                          |
| -------------- | -------- | ------------------------------------------------------------------------------------ |
| `DSB_USERNAME` | yes      | DSBmobile username/ID                                                                |
| `DSB_PASSWORD` | yes      | DSBmobile password                                                                   |
| `DSB_CLASS`    | no       | Default class filter for substitutions (e.g. `07b`), can be overridden in every call |

`-e NAME` without a value passes the variable from your shell, where it has to be exported.

## CLI

Arguments after the image name go to the CLI:

```bash
docker run --rm -e DSB_USERNAME -e DSB_PASSWORD -e DSB_CLASS udondan/dsbmobile substitutions
docker run --rm -e DSB_USERNAME -e DSB_PASSWORD udondan/dsbmobile substitutions --class 07b
docker run --rm -e DSB_USERNAME -e DSB_PASSWORD udondan/dsbmobile timetables
docker run --rm -e DSB_USERNAME -e DSB_PASSWORD udondan/dsbmobile news
docker run --rm -e DSB_USERNAME -e DSB_PASSWORD udondan/dsbmobile documents
```

All commands print JSON. As an alias, the image behaves like an installed `dsbmobile`:

```bash
alias dsbmobile='docker run --rm -e DSB_USERNAME -e DSB_PASSWORD -e DSB_CLASS udondan/dsbmobile'

dsbmobile substitutions --class 07b
```

## MCP server

```bash
docker run --rm -i -e DSB_USERNAME -e DSB_PASSWORD -e DSB_CLASS udondan/dsbmobile
```

`-i` keeps stdin open, which the server uses to talk to the client.

Claude Desktop (`claude_desktop_config.json`), other MCP clients take the same `command`, `args` and `env`:

```json
{
  "mcpServers": {
    "dsbmobile": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "-e",
        "DSB_USERNAME",
        "-e",
        "DSB_PASSWORD",
        "-e",
        "DSB_CLASS",
        "udondan/dsbmobile"
      ],
      "env": {
        "DSB_USERNAME": "your_username",
        "DSB_PASSWORD": "your_password",
        "DSB_CLASS": "07b"
      }
    }
  }
}
```

### Tools

All tools are read-only.

| Tool                | Description                                                                 |
| ------------------- | --------------------------------------------------------------------------- |
| `get_substitutions` | Substitution plans, one per day, optionally filtered by class (`className`) |
| `get_timetables`    | Timetable entries with plan URLs                                            |
| `get_news`          | News from the school                                                        |
| `get_documents`     | Documents published by the school                                           |

### Docker MCP Toolkit

The image works with the [Docker MCP Toolkit](https://docs.docker.com/ai/mcp-catalog-and-toolkit/toolkit/) of Docker Desktop. The gateway starts the container on demand, and the credentials are stored as Toolkit secrets instead of plain text in the client configuration:

```bash
mkdir -p ~/.docker/mcp/catalogs
curl -fsSL https://raw.githubusercontent.com/udondan/dsbmobile/main/docker-mcp.yml -o ~/.docker/mcp/catalogs/dsbmobile.yml
docker mcp profile create --name dsbmobile --id dsbmobile --server "file://$HOME/.docker/mcp/catalogs/dsbmobile.yml"

docker mcp secret set dsbmobile.username=your_username
docker mcp secret set dsbmobile.password=your_password
docker mcp secret set dsbmobile.class=07b # optional

docker mcp client connect claude-desktop --profile dsbmobile
```

Details: [README, section Docker MCP Toolkit](https://github.com/udondan/dsbmobile#docker-mcp-toolkit).

## Tags

- `x.y.z`, `x.y`, `x`: release versions
- `latest`: most recent release

Platforms: `linux/amd64`, `linux/arm64`. The image runs as the unprivileged user `node` (ID 1000) and ships without npm.

## Verify the signature

Images are signed with [cosign](https://github.com/sigstore/cosign) (keyless, via GitHub Actions) and come with SBOM and provenance attestations.

```bash
cosign verify udondan/dsbmobile:latest \
  --certificate-identity-regexp '^https://github\.com/udondan/dsbmobile/\.github/workflows/publish\.yml@refs/(tags/v|heads/main$)' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

## License

[MIT](https://github.com/udondan/dsbmobile/blob/main/LICENSE)
