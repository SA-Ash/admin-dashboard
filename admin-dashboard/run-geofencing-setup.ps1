$ACCESS_TOKEN = "syt_cHJlZXRoYW0_LhwhNSxvYWELpFrLFssP_4WWbiv"
$MATRIX_SERVER = "https://matrix.magickplace.com"

Write-Host "Creating Geofencing Rooms..." -ForegroundColor Green

# Create Geofences room
$geofenceBody = @{
    name = "Geofences"
    topic = "Geofence zone definitions"
    preset = "private_chat"
    visibility = "private"
    room_alias_name = "geofences"
} | ConvertTo-Json

$geofenceResponse = Invoke-RestMethod -Uri "$MATRIX_SERVER/_matrix/client/v3/createRoom" -Method POST -Headers @{ "Authorization" = "Bearer $ACCESS_TOKEN"; "Content-Type" = "application/json" } -Body $geofenceBody
$GEOFENCE_ROOM_ID = $geofenceResponse.room_id
Write-Host "Geofences room: $GEOFENCE_ROOM_ID" -ForegroundColor Cyan

# Create Locations room
$locationBody = @{
    name = "User Locations"
    topic = "Real-time user location updates"
    preset = "private_chat"
    visibility = "private"
    room_alias_name = "locations"
} | ConvertTo-Json

$locationResponse = Invoke-RestMethod -Uri "$MATRIX_SERVER/_matrix/client/v3/createRoom" -Method POST -Headers @{ "Authorization" = "Bearer $ACCESS_TOKEN"; "Content-Type" = "application/json" } -Body $locationBody
$LOCATION_ROOM_ID = $locationResponse.room_id
Write-Host "Locations room: $LOCATION_ROOM_ID" -ForegroundColor Cyan

# Update matrixApi.js
$apiFilePath = "src\api\matrixApi.js"
$content = Get-Content $apiFilePath -Raw
$content = $content -replace "const GEOFENCE_ROOM_ID = '[^']*';", "const GEOFENCE_ROOM_ID = '$GEOFENCE_ROOM_ID';"
$content = $content -replace "const LOCATION_ROOM_ID = '[^']*';", "const LOCATION_ROOM_ID = '$LOCATION_ROOM_ID';"
Set-Content $apiFilePath $content

Write-Host "Setup complete!" -ForegroundColor Green
