FROM base-dev:latest
WORKDIR /work
USER root

RUN --mount=type=cache,target=/var/lib/apt/lists/ \
    --mount=type=cache,target=/var/cache/apt/ \
    apt-get update \
    && apt-get install -y --no-install-recommends \
      vim \
      gh

ENV PATH="/root/.cargo/bin:${PATH}"
RUN cargo install cargo-watch
COPY --chmod=755 ./backend/watch.sh /work/backend/watch.sh
CMD ["/work/backend/watch.sh"]
