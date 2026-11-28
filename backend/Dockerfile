FROM golang:1.27-alpine AS build
WORKDIR /src
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/qoura-api .

FROM alpine:3.22
RUN adduser -D -H -u 10001 appuser
WORKDIR /app
COPY --from=build /out/qoura-api /app/qoura-api
USER appuser
EXPOSE 8080
ENTRYPOINT ["/app/qoura-api"]
