# Ejemplo conceptual en apps/engine/creative_director.py
import google.generativeai as genai

def generate_scene_brief(context_prompt, world_rules):
    model = genai.GenerativeModel('gemini-1.5-pro-latest')
    prompt = f"Eres un director creativo. Genera una breve descripción de escena y una sugerencia de arte conceptual en no más de 100 palabras. Reglas del mundo: {world_rules}. Contexto: {context_prompt}"
    response = model.generate_content(prompt)
    return response.text