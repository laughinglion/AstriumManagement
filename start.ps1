Write-Host "Starting Astrium Management Backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "cd backend; npm start" -WindowStyle Normal

Write-Host "Starting Astrium Management Frontend..." -ForegroundColor Green
Start-Process powershell -ArgumentList "cd frontend; npm run dev" -WindowStyle Normal

Write-Host "Application is launching..." -ForegroundColor Yellow
Write-Host "Backend: http://localhost:5000"
Write-Host "Frontend: http://localhost:5173"
