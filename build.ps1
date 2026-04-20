# build-and-push.ps1
$version = "45"
$imageName = "web-admin"
$registry = "registry.theborusik.ru"
$username = "admin"
$password = "123456"

Write-Host "=== Building web-admin v$version ===" -ForegroundColor Cyan

# 1. Сборка проекта
Write-Host "Running npm build..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ npm build failed!" -ForegroundColor Red
    exit 1
}

# 2. Docker build с двумя тегами: version и latest
$imageTag = "$registry/$imageName`:$version"
$imageLatest = "$registry/$imageName`:latest"

Write-Host "Building Docker image..." -ForegroundColor Yellow
docker build -t $imageTag -t $imageLatest .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker build failed!" -ForegroundColor Red
    exit 1
}

# # 3. Логин в registry
Write-Host "Logging into registry..." -ForegroundColor Yellow
docker login $registry -u $username -p $password

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Registry login failed!" -ForegroundColor Red
    exit 1
}

# 4. Push в registry (только version тег, если нужно)
Write-Host "Pushing to registry..." -ForegroundColor Yellow
docker push $imageTag
# docker push $imageLatest  # Раскомментировать если нужно latest

Write-Host "✅ Image pushed to registry: $imageTag" -ForegroundColor Green

# 5. Очистка локальных образов (опционально)
Write-Host "Cleaning up local images..." -ForegroundColor Gray
docker rmi $imageTag $imageLatest

Write-Host "=== Done! ===" -ForegroundColor Green
