# BLOOM Contact 폼 설정

Contact 폼은 Formspree의 HTTPS 엔드포인트로 직접 전송합니다. 수신 주소는 Formspree 대시보드에 설정하고, 사이트 빌드에는 공개 Form ID를 전달합니다.

1. [Formspree 가입](https://formspree.io/register) 후 프로젝트와 새 폼을 만듭니다. 폼 이름은 `BLOOM Contact Form`으로 지정합니다.
2. 폼의 이메일 알림 수신자로 실제로 확인할 수 있는 주소를 지정하고, 필요한 경우 주소를 인증합니다. 배포 주소는 GitHub Pages 설정에서 확인합니다.
3. Formspree Integration에 표시되는 `https://formspree.io/f/…` 주소에서 마지막 부분의 Form ID만 복사합니다. `.env.example`을 참고해 프로젝트의 `.env.local`에 입력합니다.

   ```dotenv
   VITE_FORMSPREE_FORM_ID=여기에_실제_Form_ID
   ```

4. GitHub Actions로 빌드한다면 저장소의 Actions 변수에 `VITE_FORMSPREE_FORM_ID`를 등록하고 기존 빌드 단계에 전달합니다.

   ```yaml
   - run: npm run build
     env:
       VITE_FORMSPREE_FORM_ID: ${{ vars.VITE_FORMSPREE_FORM_ID }}
   ```

   로컬에서 빌드한다면 환경 변수를 설정한 뒤 `npm run build`로 생성한 `dist`를 기존 Pages 방식으로 게시합니다. 현재 포트폴리오는 사이트 루트에서 제공되는 Pages 또는 커스텀 도메인 설정을 사용합니다. 저장소 이름 아래의 하위 경로로 배포할 때는 기존 사이트의 자산·링크 경로를 별도로 검증해야 합니다. ID를 바꿀 때마다 다시 빌드합니다. 브라우저에서 공개되는 ID이므로 계정 암호, 비밀 키, 수신 주소를 Vite 환경 변수에 넣지 마세요.

5. Formspree의 **Restrict to Domain**에 실제 공개 호스트명만 입력합니다. 프로토콜과 경로는 빼고, 운영 중인 커스텀 도메인이 있으면 해당 호스트를 기준으로 설정합니다. Formspree의 스팸 필터 설정도 확인합니다. 도메인 제한은 브라우저의 Referer 헤더를 사용합니다. [도메인 제한](https://help.formspree.io/articles/form-and-project-settings/restrict-to-domain/) · [스팸 관리](https://help.formspree.io/articles/troubleshooting/how-to-prevent-spam)
6. 운영 주소의 Contact 폼에서 본인이 제어하는 답장용 주소와 짧은 테스트 문구로 한 건을 전송합니다. Formspree 대시보드와 수신함에서 이름, 제목, 메시지, `submitted_at`(UTC), `source`를 확인합니다. 수신 메일의 답장 대상이 폼에 입력한 주소인지 확인합니다. 기본 이메일 알림은 `email`을 Reply-To로 사용합니다. [필드와 알림 설정](https://help.formspree.io/articles/building-your-form/special-fields)

설정값이 없으면 폼은 표시되고 전송 버튼은 비활성화됩니다. 전송 중에는 중복 요청을 막고, 실패 시 입력 내용을 유지합니다. 같은 페이지의 연속 시도는 12초 간격으로 제한됩니다. Formspree가 429를 반환하면 응답의 재시도 시간 또는 기본 60초를 적용합니다. 브라우저의 제한은 서비스 측 필터와 전송량 제한을 보조합니다. [서비스 전송량 제한](https://help.formspree.io/articles/form-and-project-settings/system-limits)
