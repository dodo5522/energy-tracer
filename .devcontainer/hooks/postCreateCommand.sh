set -euo pipefail

mkdir -p ~/.codex
cp --update=none .devcontainer/config/codex/config.toml ~/.codex/config.toml
