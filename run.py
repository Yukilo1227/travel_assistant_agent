"""一键启动旅游规划助手——同时启动后端和前端"""
import subprocess, sys, os, time, webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))

backend = subprocess.Popen(
    [sys.executable, "-m", "backend.server"],
    cwd=ROOT,
    creationflags=subprocess.CREATE_NEW_CONSOLE if sys.platform == "win32" else 0,
)

frontend = subprocess.Popen(
    ["npm", "run", "dev"],
    cwd=os.path.join(ROOT, "frontend"),
    shell=True,
    creationflags=subprocess.CREATE_NEW_CONSOLE if sys.platform == "win32" else 0,
)

print("=" * 50)
print("  旅游规划助手已启动")
print("  后端: http://localhost:8000")
print("  前端: http://localhost:3000")
print("=" * 50)
print("关闭此窗口不影响服务运行。")

time.sleep(3)
webbrowser.open("http://localhost:3000")

try:
    backend.wait()
    frontend.wait()
except KeyboardInterrupt:
    backend.terminate()
    frontend.terminate()
    print("已停止所有服务")
