FROM tiangolo/node-frontend:latest as build-stage
WORKDIR /app

COPY package*.json /app/
RUN npm install
COPY ./ /app/
RUN npm run build -- --output-path=./dist/out

FROM nginx:1.13.3-alpine
COPY --from=build-stage /app/dist/out/ /usr/share/nginx/html
COPY --from=build-stage /app/default.conf /etc/nginx/conf.d/
CMD ["nginx", "-g", "daemon off;"]

