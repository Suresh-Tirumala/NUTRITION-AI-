import os
import mimetypes
from fastapi import FastAPI, Response
from fastapi.responses import FileResponse
from dotenv import load_dotenv

# Load configuration from .env
load_dotenv()

app = FastAPI()

# Map .tsx and .ts files to javascript MIME types for browser module support
mimetypes.add_type('application/javascript', '.tsx')
mimetypes.add_type('application/javascript', '.ts')

@app.get('/env-config.js')
async def env_config():
    """
    Exposes GROQ_API_KEY to the browser as process.env.GROQ_API_KEY.
    """
    api_key = os.getenv('GROQ_API_KEY', 'your_groq_api_key_here')
    js_content = f'''
        window.process = {{ env: {{ GROQ_API_KEY: "{api_key}" }} }};
        var process = window.process;
    '''
    return Response(
        content=js_content,
        media_type='application/javascript',
        headers={'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'}
    )

@app.get("/{path:path}")
async def serve_static_or_index(path: str):
    if not path or path == "/":
        return FileResponse("index.html")
    
    file_path = os.path.join(".", path)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        return FileResponse(file_path)
    
    return FileResponse("index.html")

if __name__ == '__main__':
    import uvicorn
    port = int(os.getenv('PORT', 5000))
    api_key = os.getenv('GROQ_API_KEY', '')
    
    print("\n" + "═"*60)
    print("           NUTRIAI - LPU PRODUCTION NODE")
    print("═"*60)
    
    if not api_key or "your_groq_api_key" in api_key:
        print(" [!] WARNING: No valid GROQ_API_KEY detected in .env")
        print(" [!] Obtain your key at: https://console.groq.com/")
    else:
        print(f" [+] API Status: ACTIVE (Provider: Groq Cloud)")
        
    print(f" [+] Deployment URL: http://localhost:{port}")
    print(" [+] Engine: Llama-3 (High-Speed Inference)")
    print("═"*60 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=port)