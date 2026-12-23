FROM node:22 AS storefront
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS publish
WORKDIR /app
COPY backend/ backend/
COPY --from=storefront /app/dist/ dist/
RUN dotnet publish backend/iQibla.Api.csproj -c Release -o /publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=publish /publish/ .
ENV ASPNETCORE_URLS=http://+:8103
ENV Media__Root=/data/uploads
EXPOSE 8103
ENTRYPOINT ["dotnet", "iQibla.Api.dll"]
