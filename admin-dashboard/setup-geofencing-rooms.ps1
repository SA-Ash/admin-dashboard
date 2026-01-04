# Simplified Geofencing Setup
# This script will guide you through getting your access token

Write-Host "=== Geofencing Rooms Setup ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Step 1: Get your access token" -ForegroundColor Yellow
Write-Host "1. Open http://localhost:5174/ in your browser" -ForegroundColor White
Write-Host "2. Press F12 to open DevTools" -ForegroundColor White
Write-Host "3. Go to Console tab" -ForegroundColor White
Write-Host "4. Type: localStorage.getItem('matrix_access_token')" -ForegroundColor White
Write-Host "5. Copy the token (starts with 'syt_')" -ForegroundColor White
Write-Host ""

$ACCESS_TOKEN = Read-Host "Paste your access token here"

if ([string]::IsNullOrWhiteSpace($ACCESS_TOKEN)) {
    Write-Host "Error: No token provided!" -ForegroundColor Red
    exit 1
}

$MATRIX_SERVER = "https://matrix.magickplace.com"

Write-Host ""
Write-Host "Creating rooms on $MATRIX_SERVER..." -ForegroundColor Green
Write-Host ""

# Create Geofences room
try {
    $geofenceBody = @{
        name = "Geofences"
        topic = "Geofence zone definitions"
        preset = "private_chat"
        visibility = "private"
        room_alias_name = "geofences"
    } | ConvertTo-Json

    $geofenceResponse = Invoke-RestMethod `
        -Uri "$MATRIX_SERVER/_matrix/client/v3/createRoom" `
        -Method POST `
        -Headers @{ 
            "Authorization" = "Bearer $ACCESS_TOKEN"
            "Content-Type" = "application/json"
        } `
        -Body $geofenceBody

    $GEOFENCE_ROOM_ID = $geofenceResponse.room_id
    Write-Host "✓ Geofences room created!" -ForegroundColor Green
    Write-Host "  Room ID: $GEOFENCE_ROOM_ID" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Failed to create Geofences room" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    exit 1
}

# Create Locations room
try {
    $locationBody = @{
        name = "User Locations"
        topic = "Real-time user location updates"
        preset = "private_chat"
        visibility = "private"
        room_alias_name = "locations"
    } | ConvertTo-Json

    $locationResponse = Invoke-RestMethod `
        -Uri "$MATRIX_SERVER/_matrix/client/v3/createRoom" `
        -Method POST `
        -Headers @{ 
            "Authorization" = "Bearer $ACCESS_TOKEN"
            "Content-Type" = "application/json"
        } `
        -Body $locationBody

    $LOCATION_ROOM_ID = $locationResponse.room_id
    Write-Host "✓ Locations room created!" -ForegroundColor Green
    Write-Host "  Room ID: $LOCATION_ROOM_ID" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Failed to create Locations room" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Now updating matrixApi.js..." -ForegroundColor Yellow

# Update matrixApi.js
$apiFilePath = "src\api\matrixApi.js"
if (Test-Path $apiFilePath) {
    $content = Get-Content $apiFilePath -Raw
    
    # Replace the room IDs
    $content = $content -replace "const GEOFENCE_ROOM_ID = '[^']*';", "const GEOFENCE_ROOM_ID = '$GEOFENCE_ROOM_ID';"
    $content = $content -replace "const LOCATION_ROOM_ID = '[^']*';", "const LOCATION_ROOM_ID = '$LOCATION_ROOM_ID';"
    
    Set-Content $apiFilePath $content
    
    Write-Host "✓ matrixApi.js updated with room IDs!" -ForegroundColor Green
} else {
    Write-Host "⚠ Could not find matrixApi.js - please update manually:" -ForegroundColor Yellow
    Write-Host "  GEOFENCE_ROOM_ID = '$GEOFENCE_ROOM_ID'" -ForegroundColor Cyan
    Write-Host "  LOCATION_ROOM_ID = '$LOCATION_ROOM_ID'" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "🎉 All done! You can now use the Geofencing page." -ForegroundColor Green
Write-Host "   Go to: http://localhost:5174/geofencing" -ForegroundColor Cyan
