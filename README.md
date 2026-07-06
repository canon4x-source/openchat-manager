# OpenManager - GitHub Pages 배포용

## 로그인
- 아이디: `yongsan_go`
- 비밀번호: `260706`

## GitHub Pages 배포 방법
1. GitHub에서 새 저장소(repository)를 만듭니다. 예: `openchat-manager`
2. 이 폴더 안의 파일을 모두 업로드합니다.
   - `index.html`
   - `style.css`
   - `app.js`
   - `.nojekyll`
3. GitHub 저장소에서 `Settings` → `Pages`로 이동합니다.
4. `Build and deployment`에서 다음처럼 설정합니다.
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. `Save`를 누릅니다.
6. 잠시 후 아래 형식의 주소가 생성됩니다.
   - `https://깃허브아이디.github.io/openchat-manager/`

## 모바일 사용
휴대폰 브라우저에서 배포 주소 접속 후 `홈 화면에 추가`를 누르면 앱처럼 사용할 수 있습니다.

## 주의
현재 버전은 무료 프로토타입이므로 데이터가 각 기기 브라우저에 저장됩니다. 여러 운영진이 같은 데이터를 공유하려면 추후 Supabase 같은 무료 DB 연결이 필요합니다.
