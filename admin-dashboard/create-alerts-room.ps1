# PowerShell script to create alerts room on Matrix server
# Run this from Windows to create the room on your Matrix server

Write-Host "=== Creating JJAWAN Alerts Room ===" -ForegroundColor Green
Write-Host ""

# Get credentials
$adminUser = Read-Host "Enter admin username (without @)"
$adminPass = Read-Host "Enter admin password" -AsSecureString
$adminPassPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($adminPass))

# Step 1: Login
Write-Host "Step 1: Logging in as admin..." -ForegroundColor Yellow

$loginBody = @{
    type = "m.login.password"
    identifier = @{
        type = "m.id.user"
        user = "@${adminUser}:matrix.magickplace.com"
    }
    password = $adminPassPlain
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://192.168.0.189:8008/_matrix/client/v3/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody
    
    $accessToken = $loginResponse.access_token
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ Login failed! Check your credentials." -ForegroundColor Red
    Write-Host $_.Exception.Message
    exit 1
}

# Step 2: Create alerts room
Write-Host "Step 2: Creating alerts room..." -ForegroundColor Yellow

$roomBody = @{
    name = "System Alerts"
    topic = "Emergency and system notifications - DO NOT LEAVE THIS ROOM"
    preset = "public_chat"
    room_alias_name = "alerts"
    power_level_content_override = @{
        events_default = 100
        users_default = 0
        invite = 100
        kick = 100
        ban = 100
        redact = 100
        state_default = 100
        users = @{
            "@${adminUser}:matrix.magickplace.com" = 100
        }
    }
} | ConvertTo-Json -Depth 10

try {
    $roomResponse = Invoke-RestMethod -Uri "http://192.168.0.189:8008/_matrix/client/v3/createRoom" `
        -Method Post `
        -ContentType "application/json" `
        -Headers @{ Authorization = "Bearer $accessToken" } `
        -Body $roomBody
    
    $roomId = $roomResponse.room_id
    Write-Host "✅ Alerts room created successfully!" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "=== IMPORTANT: Save these values ===" -ForegroundColor Cyan
    Write-Host "Room ID: $roomId" -ForegroundColor White
    Write-Host "Room Alias: #alerts:matrix.magickplace.com" -ForegroundColor White
    Write-Host ""
    
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Update admin-dashboard/src/api/matrixApi.js"
    Write-Host "   Replace: const ALERTS_ROOM_ID = '!REPLACE_WITH_YOUR_ROOM_ID:matrix.magickplace.com';"
    Write-Host "   With:    const ALERTS_ROOM_ID = '$roomId';"
    Write-Host ""
    Write-Host "2. Update Flutter app as per the guide"
    Write-Host ""
    
    # Copy room ID to clipboard
    $roomId | Set-Clipboard
    Write-Host "✅ Room ID copied to clipboard!" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Room creation failed!" -ForegroundColor Red
    Write-Host $_.Exception.Message
    exit 1
}
