# Build the React app, then serve it with nginx (which also proxies /api and /uploads to the backend).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Optional build-time settings (see .env.example)
ARG VITE_NOMINATIM_URL=
ARG VITE_NOMINATIM_EMAIL=
ENV VITE_NOMINATIM_URL=$VITE_NOMINATIM_URL VITE_NOMINATIM_EMAIL=$VITE_NOMINATIM_EMAIL
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
