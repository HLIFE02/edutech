# GitHub Push 가이드

## 📋 GitHub에 프로젝트 Push하기

터미널에서 아래 명령어를 순서대로 실행하세요.

### Step 1: Git 초기화 및 Remote 설정

```bash
cd c:\Users\DONGHUN\Desktop\eduTech_helpMe-main\eduTech

# Git 초기화 (이미 되어있다면 스킵)
git init

# Remote 저장소 추가
git remote add origin https://github.com/HLIFE02/edutech.git

# Remote 확인
git remote -v
```

### Step 2: 변경사항 추가 및 커밋

```bash
# 모든 변경사항 추가
git add .

# 커밋 메시지와 함께 커밋
git commit -m "feat: Add metacognition features and login logging system

- Add metacognition evaluation with auto node color change
- Implement login logging system with Supabase
- Add login history tracking with IP, User Agent, device info
- Update node colors based on meta scores (high/medium/low)
- Add MetaCognitionModal component
- Add loginLogger service"
```

### Step 3: Push

기본 브랜치가 `main`인 경우:
```bash
git branch -M main
git push -u origin main
```

기본 브랜치가 `master`인 경우:
```bash
git push -u origin master
```

### Step 4: 인증

GitHub 인증이 필요할 수 있습니다:

#### Option 1: Personal Access Token (권장)
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token (classic)
3. repo 권한 선택
4. 토큰 생성 후 복사
5. push 시 비밀번호 대신 토큰 입력

#### Option 2: GitHub CLI
```bash
# GitHub CLI 설치 후
gh auth login
git push -u origin main
```

---

## 🔧 트러블슈팅

### 문제 1: Remote already exists

```bash
# 기존 remote 삭제 후 다시 추가
git remote remove origin
git remote add origin https://github.com/HLIFE02/edutech.git
```

### 문제 2: Push 거부됨 (non-fast-forward)

```bash
# 강제 push (주의: 원격 저장소 덮어씀)
git push -f origin main
```

또는

```bash
# Pull 후 merge
git pull origin main --allow-unrelated-histories
git push origin main
```

### 문제 3: 인증 실패

- Personal Access Token 사용
- 또는 SSH key 설정

---

## 📝 추가 명령어

### 브랜치 확인
```bash
git branch
git branch -a
```

### 상태 확인
```bash
git status
```

### 로그 확인
```bash
git log --oneline
```

### .gitignore 확인
```bash
# .gitignore 파일에서 제외된 파일 확인
git status --ignored
```

---

## ✅ 완료!

모든 단계가 완료되면 https://github.com/HLIFE02/edutech 에서 코드를 확인할 수 있습니다! 🎉
