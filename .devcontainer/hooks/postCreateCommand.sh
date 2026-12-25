set -euo pipefail

mkdir -p /home/ubuntu/.codex
cp --update=none .devcontainer/config/codex/config.toml /home/ubuntu/.codex/config.toml
