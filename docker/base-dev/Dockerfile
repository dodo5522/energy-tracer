FROM ubuntu:26.04
WORKDIR /work
USER root

RUN --mount=type=cache,target=/var/lib/apt/lists/ \
    --mount=type=cache,target=/var/cache/apt/ \
    apt-get update \
    && apt-get install -y --no-install-recommends \
    ca-certificates \
    build-essential \
    curl \
    git \
    locales language-pack-ja language-pack-ja-base
RUN locale-gen ja_JP.UTF-8 en_US.UTF-8 \
    && update-locale LANG=ja_JP.UTF-8

ENV MISE_INSTALL_PATH=/usr/local/bin/mise
RUN curl -fsSL https://mise.run | bash

USER ubuntu

COPY --chown=ubuntu:ubuntu mise.toml /home/ubuntu/.config/mise/config.toml
RUN mise install \
    && mise reshim
RUN echo 'eval "$(/usr/local/bin/mise activate bash)"' >> /home/ubuntu/.bashrc
ENV PATH="/usr/local/share/mise/shims:/home/ubuntu/.cargo/bin:${PATH}"

RUN mkdir -p /home/ubuntu/.codex

CMD ["/bin/bash"]
