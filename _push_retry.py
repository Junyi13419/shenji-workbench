# -*- coding: utf-8 -*-
"""带代理健康探测与严格时限的 git push 重试脚本。"""
import subprocess, sys, time, urllib.request, urllib.error, os

REPO = 'E:/WorkBuddy/2026-11-23-13-27-31/token-workbench'
PROXY = 'http://127.0.0.1:5283'
MAX_ATTEMPTS = 10
PUSH_TIMEOUT = 90  # 单次推送最长秒数

def probe(port):
    px = {"http": "http://127.0.0.1:%d" % port, "https": "http://127.0.0.1:%d" % port}
    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler(px))
        req = urllib.request.Request('https://github.com/',
                                     headers={'User-Agent': 'Mozilla/5.0 push-retry/1.0'})
        with opener.open(req, timeout=5) as r:
            return r.status
    except urllib.error.HTTPError as e:
        if e.code == 407 or e.code >= 500:
            return 0
        return e.code
    except Exception:
        return 0

def push():
    try:
        r = subprocess.run(
            ['git', '-c', 'http.version=HTTP/1.1',
             '-c', 'http.connectTimeout=20',
             '-c', 'http.lowSpeedLimit=1000',
             '-c', 'http.lowSpeedTime=20',
             'push', 'origin', 'main'],
            cwd=REPO, capture_output=True, text=True, timeout=PUSH_TIMEOUT)
        return r.returncode, (r.stdout or '').strip(), (r.stderr or '').strip()
    except subprocess.TimeoutExpired:
        return -99, '', 'timeout after %ds' % PUSH_TIMEOUT

local = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=REPO, capture_output=True, text=True).stdout.strip()

for i in range(1, MAX_ATTEMPTS + 1):
    st = probe(5283)
    t = time.strftime('%H:%M:%S')
    print('[%s] attempt %d: proxy probe HTTP %s' % (t, i, st or 'FAIL'), flush=True)
    if not st:
        time.sleep(3)
        continue
    rc, out, err = push()
    tail = (out + ' ' + err).strip().splitlines()
    print('  push exit=%d | %s' % (rc, ' | '.join(tail[-2:]) if tail else '(no output)'), flush=True)
    # 验证远端是否已包含本地提交
    rv = subprocess.run(['git', 'rev-parse', 'origin/main'], cwd=REPO,
                        capture_output=True, text=True)
    if rv.returncode == 0 and rv.stdout.strip() == local:
        print('PUSH_OK: origin/main = %s' % local, flush=True)
        sys.exit(0)
    print('  remote=%s' % (rv.stdout.strip() or rv.stderr.strip().splitlines()[0] if rv.stderr.strip() else 'n/a'), flush=True)
    time.sleep(3)

print('PUSH_FAILED: 10 次尝试均未成功', flush=True)
sys.exit(1)
