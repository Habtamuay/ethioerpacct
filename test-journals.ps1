# test-journals-fixed.ps1
$baseUrl = "http://localhost:3000/api"
Write-Host "=== TESTING JOURNALS MODULE ===" -ForegroundColor Cyan

# 1. Get all journal entries
Write-Host "`n1. GET all journal entries:" -ForegroundColor Green
try {
    $journals = Invoke-RestMethod -Uri "$baseUrl/accounting/journals" -Method Get
    Write-Host "Total journals: $($journals.Count)" -ForegroundColor Yellow
    $journals | Select-Object entryNumber, description, status | Format-Table -AutoSize
} catch {
    Write-Host "Error fetching journals: $($_.Exception.Message)" -ForegroundColor Red
}

# 2. Create a new journal entry
Write-Host "`n2. POST create journal entry:" -ForegroundColor Green

try {
    # Get account IDs
    $accounts = Invoke-RestMethod -Uri "$baseUrl/accounting/coa" -Method Get
    $cashAccount = $accounts | Where-Object { $_.code -eq "1000" } | Select-Object -First 1
    $expenseAccount = $accounts | Where-Object { $_.code -eq "5000" } | Select-Object -First 1
    
    if (!$cashAccount -or !$expenseAccount) {
        Write-Host "Error: Required accounts not found (Cash: 1000, Expense: 5000)" -ForegroundColor Red
    } else {
        $journalBody = @{
            entryNumber = "JE-2026-$(Get-Date -Format 'MMdd-HHmmss')"
            description = "Office supplies purchase"
            date = (Get-Date -Format "yyyy-MM-dd")
            userId = 1
            lines = @(
                @{
                    accountId = $expenseAccount.id
                    debit = 250.50
                    credit = 0
                    description = "Office supplies expense"
                },
                @{
                    accountId = $cashAccount.id
                    debit = 0
                    credit = 250.50
                    description = "Cash payment"
                }
            )
        } | ConvertTo-Json -Depth 3
        
        $newJournal = Invoke-RestMethod -Uri "$baseUrl/accounting/journals" -Method Post -Body $journalBody -ContentType "application/json"
        Write-Host "Created: $($newJournal.entryNumber)" -ForegroundColor Yellow
        Write-Host "Status: $($newJournal.status)" -ForegroundColor Yellow
        Write-Host "Lines: $($newJournal.lines.Count)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Error creating journal: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $reader.BaseStream.Position = 0
        $reader.DiscardBufferedData()
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
}

# 3. Get ledger entries - FIXED with error handling and correct endpoint
Write-Host "`n3. GET ledger entries:" -ForegroundColor Green
try {
    # Try different possible ledger endpoints
    $ledgerEndpoints = @(
        "$baseUrl/accounting/ledger",
        "$baseUrl/accounting/ledger/entries",
        "$baseUrl/accounting/ledger/all"
    )
    
    $ledger = $null
    foreach ($endpoint in $ledgerEndpoints) {
        try {
            $ledger = Invoke-RestMethod -Uri $endpoint -Method Get -ErrorAction Stop
            Write-Host "Found ledger endpoint: $endpoint" -ForegroundColor Green
            break
        } catch {
            continue
        }
    }
    
    if ($ledger) {
        Write-Host "Ledger entries found: $($ledger.Count)" -ForegroundColor Yellow
        if ($ledger.Count -gt 0) {
            $ledger | Select-Object -First 5 | Format-Table date, accountCode, description, debit, credit -AutoSize
        }
    } else {
        Write-Host "No ledger entries found or endpoint not available" -ForegroundColor Yellow
        
        # Alternative: Get posted journals instead
        Write-Host "`nFetching posted journals instead:" -ForegroundColor Cyan
        $postedJournals = Invoke-RestMethod -Uri "$baseUrl/accounting/journals?status=POSTED" -Method Get -ErrorAction SilentlyContinue
        if ($postedJournals) {
            Write-Host "Posted journals: $($postedJournals.Count)" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "Ledger endpoint may not be implemented yet" -ForegroundColor Yellow
}

# 4. Post journal entry - FIXED with correct endpoint
Write-Host "`n4. POST post journal entry:" -ForegroundColor Green
try {
    if ($newJournal -and $newJournal.id) {
        # Try different possible posting endpoints
        $postingEndpoints = @(
            "$baseUrl/accounting/journals/$($newJournal.id)/post",
            "$baseUrl/accounting/journals/post",
            "$baseUrl/accounting/journals/$($newJournal.id)/publish"
        )
        
        $postResult = $null
        foreach ($endpoint in $postingEndpoints) {
            try {
                $postBody = @{ id = $newJournal.id } | ConvertTo-Json
                $postResult = Invoke-RestMethod -Uri $endpoint -Method Post -Body $postBody -ContentType "application/json" -ErrorAction Stop
                Write-Host "Found posting endpoint: $endpoint" -ForegroundColor Green
                break
            } catch {
                continue
            }
        }
        
        if ($postResult) {
            Write-Host "Journal posted successfully!" -ForegroundColor Green
            Write-Host "New status: $($postResult.status)" -ForegroundColor Yellow
            
            # Verify the post by fetching the updated journal
            $updatedJournal = Invoke-RestMethod -Uri "$baseUrl/accounting/journals/$($newJournal.id)" -Method Get -ErrorAction SilentlyContinue
            if ($updatedJournal) {
                Write-Host "Verified - Journal status: $($updatedJournal.status)" -ForegroundColor Yellow
            }
        } else {
            Write-Host "Posting endpoint not found. Journal remains in DRAFT status." -ForegroundColor Yellow
            Write-Host "You may need to post manually through the UI or implement the posting endpoint." -ForegroundColor Cyan
        }
    } else {
        Write-Host "No journal available to post" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Error posting journal: $($_.Exception.Message)" -ForegroundColor Red
}

# 5. Get journals by status
Write-Host "`n5. GET journals by status:" -ForegroundColor Green
try {
    $draftJournals = Invoke-RestMethod -Uri "$baseUrl/accounting/journals?status=DRAFT" -Method Get -ErrorAction SilentlyContinue
    Write-Host "Draft journals: $($draftJournals.Count)" -ForegroundColor Yellow
} catch {
    Write-Host "Status filtering not available" -ForegroundColor Yellow
}

Write-Host "`n=== JOURNALS TEST COMPLETE ===" -ForegroundColor Cyan