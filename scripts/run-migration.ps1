# Supabase Database Migration Runner

$supabaseUrl = $env:NEXT_PUBLIC_SUPABASE_URL
$serviceRoleKey = $env:SUPABASE_SERVICE_ROLE_KEY

if (-not $supabaseUrl -or -not $serviceRoleKey) {
    Write-Error "Error: Missing environment variables`n  - NEXT_PUBLIC_SUPABASE_URL`n  - SUPABASE_SERVICE_ROLE_KEY"
    exit 1
}

$migrationFile = Join-Path $PSScriptRoot '../supabase/migrations/001_create_bookmarks_table.sql'
$migrationSQL = Get-Content $migrationFile -Raw

Write-Host "Running migration..." -ForegroundColor Cyan
Write-Host "  Project: $supabaseUrl" -ForegroundColor Gray

# Extract project ID from URL
$projectId = $supabaseUrl -replace 'https://', '' -replace '.supabase.co', ''

# Construct connection details
$dbHost = "$projectId.db.supabase.co"
$dbPort = 5432
$dbName = "postgres"
$dbUser = "postgres"

# Note: This script requires psql to be installed
# For now, output instructions for manual execution

Write-Host ""
Write-Host "To complete the migration, you have two options:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Option 1: Manual Setup (Recommended)" -ForegroundColor Green
Write-Host "  1. Go to: https://app.supabase.com" 
Write-Host "  2. Select your project"
Write-Host "  3. Go to SQL Editor"
Write-Host "  4. Create a new query"
Write-Host "  5. Copy the contents of: supabase/migrations/001_create_bookmarks_table.sql"
Write-Host "  6. Paste and click Run"
Write-Host ""
Write-Host "Option 2: Using Supabase CLI" -ForegroundColor Green
Write-Host "  Run: supabase db push"
Write-Host ""
