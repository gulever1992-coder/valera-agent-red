Add-Type -AssemblyName System.Drawing

$outPath = Join-Path $PSScriptRoot '..\art_src\l6\beaver_jet.png'
$width = 1600
$height = 320
$cellWidth = 340
$gap = 80
$grid = 4

$green = [System.Drawing.Color]::FromArgb(255, 0, 255, 0)
$outline = [System.Drawing.Color]::FromArgb(255, 12, 57, 122)
$deep = [System.Drawing.Color]::FromArgb(255, 23, 105, 182)
$blue = [System.Drawing.Color]::FromArgb(255, 45, 157, 222)
$light = [System.Drawing.Color]::FromArgb(255, 112, 207, 247)
$white = [System.Drawing.Color]::FromArgb(255, 234, 252, 255)

$bmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::None
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$g.Clear($green)

function Block([int]$x, [int]$y, [int]$w, [int]$h, $color) {
  $brush = New-Object System.Drawing.SolidBrush($color)
  $g.FillRectangle($brush, $x, $y, $w, $h)
  $brush.Dispose()
}

function Drop([int]$x, [int]$y, [int]$s) {
  Block $x $y ($s + 4) ($s + 4) $outline
  Block ($x + 4) ($y + 4) $s $s $light
  Block ($x + 4) ($y + 4) ([Math]::Max(4, $s - 4)) 4 $white
}

function Jet([int]$index, [int]$length, [bool]$alternate) {
  $originX = $index * ($cellWidth + $gap)
  $startX = $originX + 12
  $baseY = 190
  for ($d = 0; $d -lt $length; $d += $grid) {
    $rise = [Math]::Sin(($d / [double]$length) * [Math]::PI) * 25
    $y = [int]($baseY - $rise + ($d / [double]$length) * 15)
    $thick = 10 + [int](($d / [double]$length) * 15)
    # The dark stepped border creates the same compact, heavy sprite line weight.
    Block ($startX + $d - 3) ($y - 3) 10 ($thick + 6) $outline
    Block ($startX + $d) $y 8 $thick $deep
    Block ($startX + $d + 4) ($y + 3) 8 ($thick - 5) $blue
    if ((($d / $grid) % 3) -ne 2) {
      Block ($startX + $d + 4) ($y + 3) 8 4 $light
    }
    if ((($d / $grid) % 6) -eq 1) {
      Block ($startX + $d + 4) ($y + 3) 4 4 $white
    }
  }
  # Mouth-side spray, always thin and positioned at the left of its own cell.
  Drop ($startX + 4) ($baseY - 18) 4
  if ($length -gt 160) {
    Drop ($startX + 70) ($baseY - 43) 5
    Drop ($startX + 122) ($baseY - 48) 4
  }
  if ($length -gt 280) {
    $tip = $startX + $length - 3
    $tipY = $baseY - 10
    # Low, blocky splash at the impact end; no element crosses its cell boundary.
    Block ($tip - 8) ($tipY - 8) 18 34 $outline
    Block $tip ($tipY - 4) 18 27 $blue
    Block ($tip + 5) ($tipY - 2) 10 8 $light
    Block ($tip + 9) ($tipY + 5) 7 5 $white
    Block ($tip + 16) ($tipY + 16) 22 8 $outline
    Block ($tip + 18) ($tipY + 16) 19 5 $light
    if ($alternate) {
      Drop ($tip - 10) ($tipY - 48) 7
      Drop ($tip + 22) ($tipY - 67) 6
      Drop ($tip + 41) ($tipY - 32) 5
      Drop ($tip + 31) ($tipY + 38) 6
      Block ($tip - 70) ($tipY - 15) 15 5 $white
      Block ($tip - 42) ($tipY - 2) 12 5 $light
    } else {
      Drop ($tip + 3) ($tipY - 62) 6
      Drop ($tip + 34) ($tipY - 43) 7
      Drop ($tip + 50) ($tipY + 1) 5
      Drop ($tip + 12) ($tipY + 43) 5
      Block ($tip - 77) ($tipY - 5) 18 5 $white
      Block ($tip - 47) ($tipY - 18) 11 5 $light
    }
  }
}

Jet 0 112 $false
Jet 1 232 $false
Jet 2 314 $false
Jet 3 314 $true

$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
Write-Output (Resolve-Path $outPath)
