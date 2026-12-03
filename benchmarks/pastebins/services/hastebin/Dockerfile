FROM node:22-alpine
RUN npm install --global --omit=optional haste-server@0.2.1
WORKDIR /usr/local/lib/node_modules/haste-server
ENV HOST=0.0.0.0 PORT=7777
CMD ["node", "server.js"]
