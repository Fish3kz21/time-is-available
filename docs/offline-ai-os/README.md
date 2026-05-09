# Offline AI OS Starter Artifacts

This folder contains implementation-ready starter artifacts for an offline, Fedora Atomic-based AI operating system:

- `fedora-atomic-manifest.yaml`: rpm-ostree treefile manifest for a KDE-based immutable image.
- `contracts/proto/eliteos_ai.proto`: gRPC contract definitions for all 10 core daemons.
- `contracts/dbus/eliteos.ai.xml`: D-Bus introspection XML for desktop/session integration.
- `templates/rust-daemons/`: Rust workspace scaffold with one shared crate and ten daemon binaries.

## Service default ports
Each daemon now has an explicit default port in its CLI (override with `--port`).

- ai-modeld: 7001
- ai-routerd: 7002
- ai-indexd: 7003
- ai-shelld: 7004
- ai-guardd: 7005
- ai-memoryd: 7006
- ai-updated: 7007
- ai-observd: 7008
- ai-voiced: 7009
- ai-devassistd: 7010

## Quick start

```bash
cd docs/offline-ai-os/templates/rust-daemons
cargo check
cargo run -p ai-modeld
```

Override bind host / log level / config / port:

```bash
cargo run -p ai-routerd -- --bind-host 0.0.0.0 --log-level debug --config /etc/elite-os/config.toml --port 7702
```
