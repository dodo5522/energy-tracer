FROM base-dev
WORKDIR /work
USER root

RUN --mount=type=cache,target=/var/lib/apt/lists/ \
    --mount=type=cache,target=/var/cache/apt/ \
    apt-get update \
    && apt-get install -y --no-install-recommends \
    vim \
    gh
RUN mkdir -p /work/frontend/node_modules \
    && chown -R ubuntu:ubuntu /work/frontend/node_modules

USER ubuntu
CMD ["/bin/bash"]
