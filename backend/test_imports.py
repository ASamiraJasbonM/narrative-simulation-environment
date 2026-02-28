# test_imports.py
import os
import sys
from pathlib import Path

print("=" * 60)
print("PRUEBA DE IMPORTACIONES")
print("=" * 60)

# 1. Verificar directorio actual
print(f"\n📂 Directorio actual: {Path.cwd()}")

# 2. Agregar el directorio actual al path
sys.path.insert(0, str(Path.cwd()))
print("✅ Directorio agregado al path")

# 3. Probar importación directa
try:
    from apps.worlds import models
    print("✅ Importación directa de apps.worlds: OK")
    print(f"   Modelos disponibles: {[m for m in dir(models) if m.endswith('Model')]}")
except Exception as e:
    print(f"❌ Error importando apps.worlds: {e}")

# 4. Configurar Django y probar
print("\n🔧 Configurando Django...")
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'narrative_core.settings')

try:
    import django
    django.setup()
    print("✅ Django configurado correctamente")
    
    from django.apps import apps
    installed_apps = [app.label for app in apps.get_app_configs()]
    print(f"\n📋 Apps instaladas: {', '.join(installed_apps)}")
    
    if 'worlds' in installed_apps:
        print("✅ App 'worlds' encontrada en INSTALLED_APPS")
        
        # Probar el modelo World
        World = apps.get_model('worlds', 'World')
        print(f"✅ Modelo World encontrado: {World}")
    else:
        print("❌ App 'worlds' NO encontrada en INSTALLED_APPS")
        
except Exception as e:
    print(f"❌ Error configurando Django: {e}")

print("\n" + "=" * 60)