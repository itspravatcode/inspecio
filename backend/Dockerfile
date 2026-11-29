# --- build ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

# --- run ---
FROM eclipse-temurin:21-jre
RUN useradd --system --uid 10001 inspecio && mkdir -p /data/uploads && chown -R inspecio /data
WORKDIR /app
COPY --from=build /src/target/inspecio-backend-*.jar app.jar
USER inspecio
ENV SPRING_PROFILES_ACTIVE=prod \
    APP_UPLOAD_DIR=/data/uploads \
    JAVA_OPTS="-XX:MaxRAMPercentage=75"
VOLUME /data/uploads
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
