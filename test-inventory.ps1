# test-inventory.ps1
$baseUrl = "http://localhost:3000/api"
Write-Host "=== TESTING INVENTORY MODULE ===" -ForegroundColor Cyan

# 1. Get inventory info
Write-Host "`n1. GET inventory info:" -ForegroundColor Green
$info = Invoke-RestMethod -Uri "$baseUrl/inventory" -Method Get
$info | ConvertTo-Json

# 2. Try to get items (once implemented)
Write-Host "`n2. GET inventory items (when ready):" -ForegroundColor Green
try {
    $items = Invoke-RestMethod -Uri "$baseUrl/inventory/items" -Method Get
    $items | ConvertTo-Json
} catch {
    Write-Host "Items endpoint not yet implemented - Status: Migrating" -ForegroundColor Yellow
}

Write-Host "`n=== INVENTORY TEST COMPLETE ===" -ForegroundColor Cyan