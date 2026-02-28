# regenerate_py_files.ps1
Write-Host "🔄 Regenerando archivos Python desde cero..." -ForegroundColor Cyan

# Función para crear archivo con contenido UTF-8 sin BOM
function Create-PythonFile($path, $content) {
    # Crear directorio si no existe
    $dir = Split-Path $path -Parent
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    
    # Guardar archivo con encoding UTF-8 sin BOM
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($path, $content, $utf8NoBom)
    Write-Host "  ✅ Creado: $path" -ForegroundColor Green
}

# 1. Archivos __init__.py
Create-PythonFile "apps\__init__.py" ""
Create-PythonFile "apps\worlds\__init__.py" ""
Create-PythonFile "apps\characters\__init__.py" ""
Create-PythonFile "apps\engine\__init__.py" ""
Create-PythonFile "apps\narrative\__init__.py" ""
Create-PythonFile "apps\vision\__init__.py" ""
Create-PythonFile "apps\timeline\__init__.py" ""

# 2. Archivos apps.py para cada app
$appsConfig = @"
from django.apps import AppConfig

class {0}Config(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.{1}'
    verbose_name = '{2}'
"@

Create-PythonFile "apps\worlds\apps.py" ($appsConfig -f "Worlds", "worlds", "Worlds")
Create-PythonFile "apps\characters\apps.py" ($appsConfig -f "Characters", "characters", "Characters")
Create-PythonFile "apps\engine\apps.py" ($appsConfig -f "Engine", "engine", "Engine")
Create-PythonFile "apps\narrative\apps.py" ($appsConfig -f "Narrative", "narrative", "Narrative")
Create-PythonFile "apps\vision\apps.py" ($appsConfig -f "Vision", "vision", "Vision")
Create-PythonFile "apps\timeline\apps.py" ($appsConfig -f "Timeline", "timeline", "Timeline")

# 3. Archivos models.py básicos
$worldsModel = @"
from django.db import models

class World(models.Model):
    GENRE_CHOICES = [
        ('fantasy', 'Fantasía'),
        ('scifi', 'Ciencia Ficción'),
        ('romance', 'Romance'),
        ('horror', 'Terror'),
        ('mystery', 'Misterio'),
        ('adventure', 'Aventura'),
    ]
    
    name = models.CharField(max_length=100)
    description = models.TextField()
    genre = models.CharField(max_length=50, choices=GENRE_CHOICES)
    world_rules = models.JSONField(default=dict)
    visual_palette = models.JSONField(default=dict)
    emotional_darkness = models.FloatField(default=0.5)
    magic_level = models.FloatField(default=0.5)
    negative_emotion_multiplier = models.FloatField(default=1.0)
    positive_emotion_multiplier = models.FloatField(default=1.0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Mundo"
        verbose_name_plural = "Mundos"
    
    def __str__(self):
        return self.name
"@

Create-PythonFile "apps\worlds\models.py" $worldsModel

# Models básicos para otras apps
$basicModel = @"
from django.db import models

class Placeholder(models.Model):
    name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name
"@

Create-PythonFile "apps\characters\models.py" $basicModel
Create-PythonFile "apps\engine\models.py" $basicModel
Create-PythonFile "apps\narrative\models.py" $basicModel
Create-PythonFile "apps\vision\models.py" $basicModel
Create-PythonFile "apps\timeline\models.py" $basicModel

# 4. Archivos admin.py básicos
$adminBasic = @"
from django.contrib import admin
from .models import *

# Register your models here.
"@

Create-PythonFile "apps\worlds\admin.py" $adminBasic
Create-PythonFile "apps\characters\admin.py" $adminBasic
Create-PythonFile "apps\engine\admin.py" $adminBasic
Create-PythonFile "apps\narrative\admin.py" $adminBasic
Create-PythonFile "apps\vision\admin.py" $adminBasic
Create-PythonFile "apps\timeline\admin.py" $adminBasic

# 5. Archivos views.py básicos
$viewsBasic = @"
from django.shortcuts import render
from django.http import HttpResponse

# Create your views here.
"@

Create-PythonFile "apps\worlds\views.py" $viewsBasic
Create-PythonFile "apps\characters\views.py" $viewsBasic
Create-PythonFile "apps\engine\views.py" $viewsBasic
Create-PythonFile "apps\narrative\views.py" $viewsBasic
Create-PythonFile "apps\vision\views.py" $viewsBasic
Create-PythonFile "apps\timeline\views.py" $viewsBasic

# 6. Archivos tests.py básicos
$testsBasic = @"
from django.test import TestCase

# Create your tests here.
"@

Create-PythonFile "apps\worlds\tests.py" $testsBasic
Create-PythonFile "apps\characters\tests.py" $testsBasic
Create-PythonFile "apps\engine\tests.py" $testsBasic
Create-PythonFile "apps\narrative\tests.py" $testsBasic
Create-PythonFile "apps\vision\tests.py" $testsBasic
Create-PythonFile "apps\timeline\tests.py" $testsBasic

Write-Host "`n✅✅✅ Todos los archivos regenerados correctamente!" -ForegroundColor Green
Write-Host "Ahora ejecuta: python manage.py check" -ForegroundColor Yellow