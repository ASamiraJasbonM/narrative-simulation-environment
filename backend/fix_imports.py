# fix_imports.py
import os
import sys
from pathlib import Path

def fix_imports():
    print("🔧 Corrigiendo problemas de importación...")
    
    # 1. Configurar Django
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'narrative_core.settings')
    
    # 2. Agregar directorio actual al path
    current_dir = Path(__file__).resolve().parent
    if str(current_dir) not in sys.path:
        sys.path.insert(0, str(current_dir))
        print(f"✅ Directorio {current_dir} agregado al path")
    
    # 3. Verificar que podemos importar las apps
    try:
        import django
        django.setup()
        print("✅ Django configurado correctamente")
        
        from django.apps import apps
        installed = [app.label for app in apps.get_app_configs()]
        print(f"📋 Apps instaladas: {', '.join(installed)}")
        
        # 4. Verificar cada app específicamente
        for app_name in ['worlds', 'characters', 'engine', 'narrative', 'vision', 'timeline']:
            try:
                app_config = apps.get_app_config(app_name)
                print(f"   ✅ {app_name}: {app_config.verbose_name}")
                
                # Intentar importar modelos
                try:
                    models_module = __import__(f"apps.{app_name}.models", fromlist=['*'])
                    print(f"      📦 Modelos encontrados")
                except ImportError as e:
                    print(f"      ⚠️ No hay modelos aún: {e}")
                    
            except LookupError:
                print(f"   ❌ {app_name} no encontrada en INSTALLED_APPS")
                
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = fix_imports()
    if success:
        print("\n✅✅✅ Todo configurado correctamente! ✅✅✅")
        print("\nAhora puedes ejecutar:")
        print("  python manage.py makemigrations")
        print("  python manage.py migrate")
        print("  python manage.py createsuperuser")
    else:
        print("\n❌❌❌ Hubo errores. Revisa la configuración.")