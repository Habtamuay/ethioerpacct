# test-users.ps1
$baseUrl = "http://localhost:3000/api"
Write-Host "=== TESTING USERS MODULE ===" -ForegroundColor Cyan

# 1. Get all users
Write-Host "`n1. GET all users:" -ForegroundColor Green
$users = Invoke-RestMethod -Uri "$baseUrl/users" -Method Get
$users | Format-Table id, email, name, role -AutoSize

# 2. Get user by ID (id=1)
Write-Host "`n2. GET user by ID (1):" -ForegroundColor Green
$user = Invoke-RestMethod -Uri "$baseUrl/users/1" -Method Get
$user | Select-Object id, email, name, role, createdAt

# 3. Create a new user
Write-Host "`n3. POST create new user:" -ForegroundColor Green
$newUser = @{
    email = "john.doe@example.com"
    password = "password123"
    name = "John Doe"
    role = "USER"
} | ConvertTo-Json

$created = Invoke-RestMethod -Uri "$baseUrl/users" -Method Post -Body $newUser -ContentType "application/json"
Write-Host "Created user: $($created.id) - $($created.email)" -ForegroundColor Yellow

# 4. Update user
Write-Host "`n4. PUT update user:" -ForegroundColor Green
$updateData = @{
    name = "John Updated"
    role = "MANAGER"
} | ConvertTo-Json

$updated = Invoke-RestMethod -Uri "$baseUrl/users/$($created.id)" -Method Put -Body $updateData -ContentType "application/json"
Write-Host "Updated user: $($updated.name) - $($updated.role)" -ForegroundColor Yellow

# 5. Test login
Write-Host "`n5. POST login:" -ForegroundColor Green
$loginData = @{
    email = "john.doe@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $login = Invoke-RestMethod -Uri "$baseUrl/users/login" -Method Post -Body $loginData -ContentType "application/json"
    Write-Host "Login successful!" -ForegroundColor Green
    $login | ConvertTo-Json
} catch {
    Write-Host "Login failed: $_" -ForegroundColor Red
}

# 6. Delete user
Write-Host "`n6. DELETE user:" -ForegroundColor Green
Invoke-RestMethod -Uri "$baseUrl/users/$($created.id)" -Method Delete -SkipHttpErrorCheck
Write-Host "User deleted (or already removed)" -ForegroundColor Yellow

Write-Host "`n=== USERS MODULE TEST COMPLETE ===" -ForegroundColor Cyan