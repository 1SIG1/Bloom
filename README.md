# BLOOM

A desktop 3D portfolio. Run these commands from this folder with Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open Vite's local URL in a browser with WebGL 2 support. Run `npm run build` to type-check and generate the static site in `dist/`.

- **WASD** moves relative to the camera. Hold **Shift** to run.
- **Space** jumps. Drag the scene to orbit the camera.
- **E** interacts with the closest landmark. **Esc** opens a menu or closes the current panel.
- Use **Menu → Projects** to browse exhibits or go straight to the gallery. Enable Sound or Music from Settings when desired.

`src/App.tsx` handles the portfolio entry, intro and simulated Python run. `src/World.tsx` coordinates the 3D runtime, interaction and HUD. `src/plaza.ts`, `src/districts.ts`, and `src/avatar.ts` build the procedural world and character. `src/audio.ts` synthesizes sound locally.

Game screenshots and demo routes come from JW — Selected Works. Other project metadata is limited to the supplied brief. The build is local and the 3D models are procedural.

## Portfolio archive and character

The JW portfolio at `/` contains the full BLOOM project index. Its project catalog and filters are shared with the 3D world. The original JW Selected Works snapshot is available at `/archive/index.html`. Use **원본 상세 보기** on an existing project's detail screen to access the original artwork, supplemental content and detail navigation.

Work and Index open the same case study at `/projects/<slug>`. Closing a case study opened from the portfolio restores the underlying list and its scroll state. Direct links and reloads use the standalone layout. The 3D detail panel links to the full case study, and case studies with physical exhibits can start the intro with a waypoint to that exhibit.

### BLOOM

The web portfolio uses Spring Day and Spring Night with the original `jw-appearance` storage key. The 3D world keeps its own appearance and save data. The homepage loads a responsive hero image. The 3D bundle starts loading during the separate world intro.

Assets in `public/bloom/` include the two original landscapes generated with built-in ImageGen, two smaller WebP exports, the site mark, and a WebP capture of the running autumn plaza. The supplied reference photos informed the art direction. The World Preview uses the gameplay capture.

**Spring Day prompt**

Generate a realistic fine-art editorial landscape photograph for a developer portfolio hero, landscape 16:9. Spring in Korea, an airy gently curving footpath through flowering pale pink cherry trees, fresh vivid green grass, wild white blossom, a hint of clear turquoise pond to the right and soft blue sky visible through branches, mid-morning sunshine with dappled shadows. Rich detailed natural bark and almost white blossoms, subtle analog film texture, sophisticated muted colors with lush green and warm ivory. Strong depth along the path toward center right, canopy frames upper corners, no people, lettering, design, or watermark. Original scene inspired by the reference mood only.

**Spring Night prompt**

Generate an original fine-art editorial landscape photograph for a portfolio hero, landscape 16:9. Spring night in Korea, pale pink cherry blossom branches frame the top and foreground of a deep indigo lake, a small traditional wooden pavilion illuminated amber on the distant shoreline at right, velvet blue night sky and subtle natural reflections, open even composition with depth, understated cinematography and realistic textures. Pale flowers should read clearly in moonlight. Realistic, calm, sophisticated. No lettering or watermark.

### Adding a project

Add a record to `src/projects.ts` with a permanent `id`, a unique URL `slug`, an integer `order`, a title, a short description, at least one category and an exhibit color. Omit unknown dates, status and other optional fields. Use empty arrays for unconfirmed technologies and links. Use `featured` for featured sort priority and `spotlight` for the world stage program. The web list, world directory, terminal and discovery journal include the new record automatically.

Assign a `galleryId` and an unused `exhibitSlot` (0–5) for a physical display. Omit `exhibitSlot` for a directory-only project. Slots are tied to the project ID, so catalog edits and reordering leave existing placements intact. `projectPortal(id)` in `src/gallery.ts` resolves to an approach point inside the existing exhibit grounds when a physical slot exists. A future portal can use that point for guidance. Character spawn and story progress are independent of the catalog.

Use root-relative public media paths, reuse existing files, and provide descriptive alt text plus intrinsic dimensions when available. Catalog validation runs in development and during builds. Run `npm test` for catalog, search, routes and placement regression tests. When editing an existing record, retain `legacy.discoveryTitle` so its saved journal entry still matches.

Vite emits `dist/projects/<slug>/index.html` for each known project. A static host needs directory-index support (or a clean URL rewrite) for `/projects/<slug>`. A host with SPA fallback can show the portfolio's missing-project message for unknown slugs. Deploy the entire `dist/` directory at the site root.

### World.tsx extraction sequence

1. Extract React HUD and panel rendering. Pass explicit data and callbacks for the directory, settings, quest journal and map. Verify keyboard shortcuts, focus, iframe close and input blocking with panels open.
2. Extract interaction dispatch and story transitions. Keep the event order, version-1 archive format, storage keys and existing discovery identifiers. Verify seeded progress, objective advancement and side missions.
3. Extract input, movement, collision and camera logic together behind an update interface. Verify frame ordering, camera-relative movement, seating, scope controls and Neon actions.
4. Extract renderer and scene lifecycle after those interfaces settle. Keep WebGL fallback, resize, resource disposal, quality changes and return-to-intro behavior covered.

Explorer model: Kay Lousberg, KayKit Character Pack: Adventurers (Rogue), CC0 1.0. The shipped GLB retains the original mesh, skin and texture with only the clips used in the world. Source: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0


## GitHub 업로드와 정적 호스팅

업로드 ZIP을 풀어 내부 소스 파일을 저장소 루트에 추가합니다. ZIP 자체와 node_modules, dist, 캐시, 로그는 업로드하지 않습니다. 기존 저장소 이력 위에 커밋합니다.

Cloudflare Pages에서 프로덕션 브랜치를 `codex/cloudflare-pages`로 선택합니다. 루트 디렉터리는 저장소 루트, 빌드 명령은 `npm run build`, 출력 디렉터리는 `dist`입니다. Node.js 24를 사용합니다. 운영 주소가 달라지면 빌드 환경 변수 `BLOOM_SITE_URL`에 확정된 HTTPS 주소를 지정합니다. Contact 폼에는 기존 공개 `VITE_FORMSPREE_FORM_ID`를 설정합니다. 빌드가 프로젝트 상세 HTML, 사이트맵, robots.txt를 생성합니다.

현재 연구실과 사진 갤러리는 확인 가능한 구현 범위에 포함되지 않습니다. 에셋 표기는 LICENSES.md, 발표 자료는 PRESENTATION.md를 참고하세요.
