#!/usr/bin/env python3
"""
Railway 启动脚本
同时在 Railway 上运行所有 8 个 PDF 解析服务器
⚠️ 仅用于 Railway 部署，不影响本地开发
"""

import os
import sys
import subprocess
import threading
import time
from flask import Flask, send_from_directory

# 创建主 Flask 应用
app = Flask(__name__, static_folder='.')

# 静态文件服务
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

# 启动所有 PDF 服务器
def start_server(script_name, port):
    """启动单个服务器"""
    try:
        subprocess.run(
            [sys.executable, script_name],
            env={**os.environ, 'PORT': str(port)},
            check=True
        )
    except Exception as e:
        print(f"❌ {script_name} 启动失败: {e}")

def start_pdf_servers():
    """启动所有 PDF 服务器（在后台线程中）"""
    servers = [
        ('axa_pdf_server.py', 5001),
        ('aia_pdf_server.py', 5002),
        ('chowtaifook_pdf_server.py', 5003),
        ('manlife_pdf_server.py', 5004),
        ('fwd_pdf_server.py', 5005),
        ('pru_pdf_server.py', 5006),
        ('yflife_pdf_server.py', 5007),
        ('chinalife_pdf_server.py', 5008),
    ]

    threads = []
    for script, port in servers:
        if os.path.exists(script):
            thread = threading.Thread(
                target=start_server,
                args=(script, port),
                daemon=True
            )
            thread.start()
            threads.append(thread)
            print(f"✅ 启动 {script} (端口 {port})")
        else:
            print(f"⚠️  警告: {script} 不存在")

    # 等待服务器启动
    time.sleep(5)

if __name__ == '__main__':
    print("🚀 Railway 部署模式")
    print("=" * 50)

    # 启动所有 PDF 服务器
    start_pdf_servers()

    # 启动主 Web 服务器
    port = int(os.environ.get('PORT', 8080))
    print(f"\n🌐 主服务器启动在端口 {port}")
    print("=" * 50)

    app.run(host='0.0.0.0', port=port, debug=False)
