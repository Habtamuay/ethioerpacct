# test-posting-api.ps1
$baseUrl = "http://localhost:3000/api"
Write-Host "=== TESTING POSTING API ===" -ForegroundColor Cyan

# 1. Get all posting rules
Write-Host "`n1. GET all posting rules:" -ForegroundColor Green
try {
    $rules = Invoke-RestMethod -Uri "$baseUrl/accounting/posting/rules" -Method Get
    Write-Host "Found $($rules.Count) rules" -ForegroundColor Yellow
    $rules | Select-Object id, name, priority, is_active | Format-Table -AutoSize
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

# 2. Get a specific rule (id=1)
Write-Host "`n2. GET posting rule #1:" -ForegroundColor Green
try {
    $rule = Invoke-RestMethod -Uri "$baseUrl/accounting/posting/rules/1" -Method Get
    Write-Host "Rule: $($rule.name)" -ForegroundColor Yellow
    Write-Host "Condition: $($rule.condition)"
    Write-Host "Action: $($rule.action)"
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

# 3. Create a new rule
Write-Host "`n3. POST create new rule:" -ForegroundColor Green
$newRule = @{
    name = "Prevent Weekend Posting"
    description = "Don't allow posting on weekends"
    condition = "[0,6].includes(new Date(journal.date).getDay())"
    action = "throw new Error('Cannot post on weekends')"
    priority = 25
    is_active = $true
} | ConvertTo-Json

try {
    $created = Invoke-RestMethod -Uri "$baseUrl/accounting/posting/rules" -Method Post -Body $newRule -ContentType "application/json"
    Write-Host "Created rule: $($created.name) (ID: $($created.id))" -ForegroundColor Green
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

# 4. Test posting a journal (you need a valid journal ID)
Write-Host "`n4. POST post a journal:" -ForegroundColor Green
Write-Host "Note: Replace with a valid journal ID from your database" -ForegroundColor Yellow

# First, get a draft journal to post
try {
    $journals = Invoke-RestMethod -Uri "$baseUrl/accounting/journals?status=DRAFT" -Method Get -ErrorAction SilentlyContinue
    if ($journals -and $journals.Count -gt 0) {
        $journalId = $journals[0].id
        Write-Host "Using journal: $($journals[0].entryNumber)" -ForegroundColor Cyan
        
        $postResult = Invoke-RestMethod -Uri "$baseUrl/accounting/posting" -Method Post -Body (@{ journalEntryId = $journalId } | ConvertTo-Json) -ContentType "application/json"
        Write-Host "✅ Post result: $($postResult.message)" -ForegroundColor Green
        Write-Host "Entries created: $($postResult.entries.Count)"
    } else {
        Write-Host "No draft journals found to test posting" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Error posting journal: $_" -ForegroundColor Red
}

Write-Host "`n=== POSTING API TEST COMPLETE ===" -ForegroundColor Cyan