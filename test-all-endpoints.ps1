$baseUrl = "http://localhost:3000/api"

Write-Host "Testing Health Endpoint..." -ForegroundColor Green
Invoke-RestMethod -Uri http://localhost:3000/health -Method Get

Write-Host "`nTesting Users Endpoint..." -ForegroundColor Green
Invoke-RestMethod -Uri "$baseUrl/users" -Method Get

Write-Host "`nTesting COA Endpoint..." -ForegroundColor Green
Invoke-RestMethod -Uri "$baseUrl/accounting/coa" -Method Get

Write-Host "`nTesting Inventory Endpoint..." -ForegroundColor Green
Invoke-RestMethod -Uri "$baseUrl/inventory" -Method Get

Write-Host "`nAll tests completed!" -ForegroundColor Green