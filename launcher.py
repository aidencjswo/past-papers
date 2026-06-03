import webview
import os
import sys

def main():
    # PyInstaller creates a temp folder and stores path in sys._MEIPASS when frozen
    if getattr(sys, 'frozen', False) and hasattr(sys, '_MEIPASS'):
        base_dir = sys._MEIPASS
    else:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        
    html_path = os.path.join(base_dir, 'index.html')
    
    # Create a premium native desktop window (uses system Edge Chromium)
    webview.create_window(
        title='🛡️ 컴퓨터보안 프리미엄 기출학습 시스템', 
        url=html_path, 
        width=1400, 
        height=900,
        resizable=True,
        min_size=(1024, 700),
        background_color='#080c16'
    )
    # Start the native window loop
    webview.start()

if __name__ == '__main__':
    main()
