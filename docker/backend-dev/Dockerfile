FROM base-dev
WORKDIR /work
USER root

RUN --mount=type=cache,target=/var/lib/apt/lists/ \
    --mount=type=cache,target=/var/cache/apt/ \
    apt-get update \
    && apt-get install -y --no-install-recommends \
    vim \
    gh
COPY .devcontainer/config/codex/config.toml /etc/codex/config.toml

USER ubuntu
RUN cargo install cargo-watch
COPY --chown=ubuntu:ubuntu --chmod=755 ./backend/watch.sh /work/backend/watch.sh

CMD ["/work/backend/watch.sh"]
