# deep_check.py
import os
import sys
import inspect
from pathlib import Path

def deep_check():
    print("=" * 70)
    print("VERIFICACIÓN PROFUNDA DEL PROYECTO")
    print("=" * 70)
    
    # 1. Información del sistema
    print(f"\n📌 Python: {sys.version}")
    print(f"📌 Directorio actual: {Path.cwd()}")
    print(f"📌 Python Path: {sys.path}")
    
    # 2. Verificar archivo settings.py
    settings_path = Path("narrative_core/settings.py")
    if settings_path.exists():
        print(f"\n✅ settings.py encontrado")
        # Leer INSTALLED_APPS
        with open(settings_path, 'r') as f:
            content = f.read()
            if 'apps.worlds' in content:
                print("   ✅ apps.worlds en INSTALLED_APPS")
            else:
                print("   ❌ apps.worlds NO en INSTALLED_APPS")
    else:
        print("\n❌ settings.py NO encontrado")
    
    # 3. Configurar Django manualmente
    print("\n🔧 Configurando Django manualmente...")
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'narrative_core.settings')
    
    try:
        from django.conf import settings
        settings_module = os.environ['DJANGO_SETTINGS_MODULE']
        print(f"✅ DJANGO_SETTINGS_MODULE = {settings_module}")
        
        # Forzar configuración
        import django
        django.setup()
        print("✅ Django setup completado")
        
        # Verificar apps instaladas
        from django.apps import apps
        print(f"\n📋 Apps instaladas ({len(apps.get_app_configs())}):")
        for app in apps.get_app_configs():
            print(f"   • {app.label}: {app.name}")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        print(f"\n🔍 Detalles del error:")
        import traceback
        traceback.print_exc()
    
    # 4. Probar importación directa
    print("\n🔍 Probando importaciones directas...")
    
    test_apps = ['worlds', 'characters', 'engine', 'narrative', 'vision', 'timeline']
    for app in test_apps:
        try:
            module_path = f"apps.{app}"
            __import__(module_path)
            print(f"   ✅ {module_path}")
            
            # Intentar importar modelos
            try:
                models_module = __import__(f"{module_path}.models", fromlist=['*'])
                print(f"      📦 Modelos disponibles")
            except ImportError:
                print(f"      ⚠️ Sin modelos aún")
                
        except ImportError as e:
            print(f"   ❌ {module_path}: {e}")
    
    print("\n" + "=" * 70)

if __name__ == "__main__":
    deep_check()