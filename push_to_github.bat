@echo off
chcp 65001 >nul
echo ==========================================
echo GitHub Push - 전체 설정
echo ==========================================
echo.

cd /d "%~dp0"

echo [1/7] Git 초기화...
git init
if %errorlevel% neq 0 (
    echo Git 초기화 실패!
    pause
    exit /b 1
)
echo Git 초기화 완료!
echo.

echo [2/7] Remote 저장소 설정...
git remote remove origin 2>nul
git remote add origin https://github.com/HLIFE02/edutech.git
if %errorlevel% neq 0 (
    echo Remote 추가 실패!
    pause
    exit /b 1
)
echo Remote 설정 완료!
echo.

echo [3/7] Remote 확인...
git remote -v
echo.

echo [4/7] 현재 브랜치 확인...
git branch
echo.

echo [5/7] 모든 변경사항 추가...
git add .
if %errorlevel% neq 0 (
    echo 파일 추가 실패!
    pause
    exit /b 1
)
echo 파일 추가 완료!
echo.

echo [6/7] 커밋 중...
git commit -m "feat: Add metacognition evaluation and login logging system

- Implement metacognition evaluation with OpenAI
- Add auto node color change based on meta scores
- Add login logging system with Supabase
- Track login history (IP, User Agent, device info)
- Add MetaCognitionModal component
- Add loginLogger service
- Update node colors: high(green), medium(yellow), low(red)"

if %errorlevel% neq 0 (
    echo.
    echo 커밋 실패! 변경사항이 없거나 이미 커밋되었을 수 있습니다.
    echo.
    pause
    exit /b 1
)
echo 커밋 완료!
echo.

echo [7/7] GitHub에 Push 중...
echo.
echo ==========================================
echo 🔐 GitHub 인증이 필요합니다
echo ==========================================
echo.
echo Username: HLIFE02 입력
echo Password: Personal Access Token 입력
echo.
echo ⚠️ GitHub 비밀번호가 아닌 Token을 사용하세요!
echo Token 생성: https://github.com/settings/tokens
echo.
echo Push를 시작합니다...
echo.

git branch -M main
git push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo ==========================================
    echo ❌ Push 실패!
    echo ==========================================
    echo.
    echo 가능한 원인:
    echo 1. 인증 실패 - Personal Access Token을 확인하세요
    echo 2. 네트워크 문제
    echo 3. 원격 저장소에 이미 다른 내용이 있음
    echo.
    echo 강제 Push를 시도하시겠습니까? (원격 저장소의 내용을 덮어씁니다)
    echo 계속하려면 아무 키나 누르고, 취소하려면 Ctrl+C를 누르세요.
    pause >nul
    echo.
    echo 강제 Push 중...
    git push -f origin main
    
    if %errorlevel% neq 0 (
        echo.
        echo 강제 Push도 실패했습니다.
        echo.
        echo 수동으로 아래 명령어를 실행해보세요:
        echo   git pull origin main --allow-unrelated-histories
        echo   git push origin main
        echo.
        pause
        exit /b 1
    )
)

echo.
echo ==========================================
echo ✅ Push 완료!
echo ==========================================
echo.
echo 확인: https://github.com/HLIFE02/edutech
echo.
pause
