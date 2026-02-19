# test-coa.ps1
$baseUrl = "http://localhost:3000/api"
Write-Host "=== TESTING CHART OF ACCOUNTS ===" -ForegroundColor Cyan

# 1. Get all accounts
Write-Host "`n1. GET all accounts:" -ForegroundColor Green
$accounts = Invoke-RestMethod -Uri "$baseUrl/accounting/coa" -Method Get
Write-Host "Total accounts: $($accounts.Count)" -ForegroundColor Yellow
$accounts | Select-Object code, name, type | Format-Table -AutoSize

# 2. Get accounts by type
Write-Host "`n2. Get ASSET accounts:" -ForegroundColor Green
$assets = $accounts | Where-Object { $_.type -eq "ASSET" }
$assets | Format-Table code, name -AutoSize

# 3. Create a new account
Write-Host "`n3. Create new account:" -ForegroundColor Green
$newAccount = @{
    code = "1500"
    name = "Office Equipment"
    type = "ASSET"
    description = "Computers, printers, and office machines"
    userId = 1
} | ConvertTo-Json

$created = Invoke-RestMethod -Uri "$baseUrl/accounting/coa" -Method Post -Body $newAccount -ContentType "application/json"
Write-Host "Created: $($created.code) - $($created.name)" -ForegroundColor Yellow

# 4. Update account
Write-Host "`n4. Update account:" -ForegroundColor Green
$updateAccount = @{
    name = "Office Equipment & Furniture"
    description = "All office equipment and furniture"
} | ConvertTo-Json

$updated = Invoke-RestMethod -Uri "$baseUrl/accounting/coa/$($created.id)" -Method Put -Body $updateAccount -ContentType "application/json"
Write-Host "Updated: $($updated.name)" -ForegroundColor Yellow

Write-Host "`n=== COA TEST COMPLETE ===" -ForegroundColor Cyan