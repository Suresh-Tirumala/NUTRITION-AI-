
from flask import Flask, send_from_directory, make_response
import os
import mimetypes
from dotenv import load_dotenv

# Explicitly load from .env file in the current root
load_dotenv()

app = Flask(__name__, static_folder='.')

# Map .tsx and .ts files to javascript MIME type for browser module support
mimetypes.add_type('application/javascript', '.tsx')
mimetypes.add_type('application/javascript', '.ts')

@app.route('/env-config.js')
def env_config():
    """
    Exposes API_KEY to the browser as window.process.env.API_KEY.
    """
    api_key = os.getenv('API_KEY', 'your_gemini_api_key_here')
    js_content = f'''
        window.process = {{ env: {{ API_KEY: "{api_key}" }} }};
        var process = window.process;
    '''
    response = make_response(js_content)
    response.headers['Content-Type'] = 'application/javascript'
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    # Ensure static files are served if they exist
    full_path = os.path.join(app.static_folder, path)
    if path != "" and os.path.exists(full_path):
        return send_from_directory(app.static_folder, path)
    else:
        # Fallback to index.html for React SPA behavior
        return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    PORT = int(os.getenv('PORT', 5000))
    API_KEY = os.getenv('API_KEY', '')
    
    print("\n" + "="*60)
    print("          NUTRIAI - DIAGNOSTIC SYSTEM STARTING")
    print("="*60)
    
    if not API_KEY or "your_gemini_api_key" in API_KEY:
        print(" [!] CRITICAL: No API_KEY found in .env")
        print(" [!] Visit https://aistudio.google.com/ to get one.")
    else:
        print(f" [+] API Key: Loaded (Starts with: {API_KEY[:4]}...)")
        
    print(f" [+] Local Node: http://localhost:{PORT}")
    print(" [+] Environment: Python Development")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=PORT, debug=True)
